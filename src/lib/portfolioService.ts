import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
} from "firebase/firestore";
import type {
  ContactMessage,
  PortfolioDocument,
  PortfolioStats,
} from "../types/portfolio";
import { db, isFirebaseConfigured } from "./firebase";
import {
  createDefaultPortfolio,
  DEMO_USER_ID,
  DEMO_USERNAME,
  makeId,
  slugifyUsername,
} from "./defaults";
import {
  isValidEmailOrEmpty,
  preparePortfolioForSave,
  validateUsername,
} from "./validation";

const LOCAL_PORTFOLIO_KEY = "portfolio_maker_local_portfolio_v1";
const LOCAL_PUBLIC_MAP_KEY = "portfolio_maker_local_usernames_v1";
const LOCAL_MESSAGES_KEY = "portfolio_maker_local_messages_v1";
const LOCAL_STATS_KEY = "portfolio_maker_local_stats_v1";
const DRAFT_PREFIX = "portfolio_maker_draft_v1:";

function toIsoString(val: unknown): string {
  if (val instanceof Timestamp) return val.toDate().toISOString();
  if (typeof val === "string" && val) return val;
  return new Date().toISOString();
}

function readLocalPortfolio(): PortfolioDocument | null {
  try {
    const raw = localStorage.getItem(LOCAL_PORTFOLIO_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as PortfolioDocument;
  } catch {
    return null;
  }
}

function writeLocalPortfolio(docData: PortfolioDocument) {
  localStorage.setItem(LOCAL_PORTFOLIO_KEY, JSON.stringify(docData));
  try {
    const mapRaw = localStorage.getItem(LOCAL_PUBLIC_MAP_KEY);
    const map = mapRaw ? (JSON.parse(mapRaw) as Record<string, string>) : {};
    // Remove stale aliases pointing to demo user
    for (const key of Object.keys(map)) {
      if (map[key] === docData.ownerId && key !== docData.username) {
        delete map[key];
      }
    }
    map[docData.username] = docData.ownerId;
    localStorage.setItem(LOCAL_PUBLIC_MAP_KEY, JSON.stringify(map));
  } catch {
    // ignore
  }
}

export function getDraftKey(uid: string): string {
  return `${DRAFT_PREFIX}${uid}`;
}

export function loadLocalDraft(uid: string): Partial<PortfolioDocument> | null {
  try {
    const raw = localStorage.getItem(getDraftKey(uid));
    if (!raw) return null;
    return JSON.parse(raw) as Partial<PortfolioDocument>;
  } catch {
    return null;
  }
}

export function saveLocalDraft(uid: string, draft: PortfolioDocument) {
  try {
    localStorage.setItem(getDraftKey(uid), JSON.stringify(draft));
  } catch {
    // ignore storage quota errors
  }
}

export function clearLocalDraft(uid: string) {
  localStorage.removeItem(getDraftKey(uid));
}

export function getDemoPortfolio(): PortfolioDocument {
  const existing = readLocalPortfolio();
  if (existing) return existing;
  const created = createDefaultPortfolio(
    DEMO_USER_ID,
    DEMO_USERNAME,
    "Alex Rivera",
    "alex@example.com"
  );
  writeLocalPortfolio(created);
  return created;
}

export async function isUsernameAvailable(
  username: string,
  currentUid: string
): Promise<{ available: boolean; error?: string }> {
  const normalized = username.trim().toLowerCase();
  const validationError = validateUsername(normalized);
  if (validationError) return { available: false, error: validationError };

  if (!isFirebaseConfigured || !db) {
    const existing = readLocalPortfolio();
    if (!existing) return { available: true };
    if (existing.username === normalized || existing.ownerId === currentUid) {
      return { available: true };
    }
    return { available: true };
  }

  const snap = await getDoc(doc(db, "usernames", normalized));
  if (!snap.exists()) return { available: true };
  const data = snap.data() as { uid?: string };
  if (data.uid === currentUid) return { available: true };
  return { available: false, error: "This username is already taken." };
}

async function pickAvailableUsername(
  preferred: string,
  uid: string
): Promise<string> {
  const base = slugifyUsername(preferred) || `creator-${uid.slice(0, 6).toLowerCase()}`;
  const candidate = base.length >= 3 ? base : `${base}-${uid.slice(0, 4).toLowerCase()}`;
  const check = await isUsernameAvailable(candidate, uid);
  if (check.available) return candidate;
  const fallback = `${candidate.slice(0, 23)}-${uid.slice(0, 5).toLowerCase()}`;
  return fallback;
}

export async function getOrCreatePortfolio(
  uid: string,
  displayName?: string | null,
  email?: string | null
): Promise<PortfolioDocument> {
  if (!isFirebaseConfigured || !db) {
    return getDemoPortfolio();
  }

  const portfolioRef = doc(db, "portfolios", uid);
  const snap = await getDoc(portfolioRef);

  if (snap.exists()) {
    const raw = snap.data();
    return {
      ownerId: raw.ownerId,
      username: raw.username,
      published: Boolean(raw.published),
      theme: raw.theme,
      content: raw.content,
      createdAt: toIsoString(raw.createdAt),
      updatedAt: toIsoString(raw.updatedAt),
    };
  }

  const preferred =
    displayName || email?.split("@")[0] || `creator-${uid.slice(0, 6)}`;
  const username = await pickAvailableUsername(preferred, uid);
  const starter = createDefaultPortfolio(
    uid,
    username,
    displayName || email?.split("@")[0] || "Creator",
    email || ""
  );

  const firestore = db;
  await runTransaction(firestore, async (tx) => {
    const uRef = doc(firestore, "usernames", username);
    const uSnap = await tx.get(uRef);
    if (uSnap.exists() && uSnap.data()?.uid !== uid) {
      throw new Error("Username already claimed. Please retry.");
    }
    tx.set(uRef, {
      uid,
      published: starter.published,
      updatedAt: serverTimestamp(),
    });
    tx.set(portfolioRef, {
      ownerId: uid,
      username,
      published: starter.published,
      theme: starter.theme,
      content: starter.content,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });
  });

  return starter;
}

export async function savePortfolio(
  portfolio: PortfolioDocument,
  previousUsername?: string
): Promise<PortfolioDocument> {
  const { sanitized, error } = preparePortfolioForSave(portfolio);
  if (error) throw new Error(error);

  const normalizedUsername = sanitized.username;
  const nowIso = new Date().toISOString();
  const nextDoc: PortfolioDocument = {
    ...sanitized,
    username: normalizedUsername,
    updatedAt: nowIso,
  };

  if (!isFirebaseConfigured || !db) {
    writeLocalPortfolio(nextDoc);
    clearLocalDraft(nextDoc.ownerId);
    return nextDoc;
  }

  const firestore = db;
  const oldUsername = previousUsername?.trim().toLowerCase();
  const renaming = Boolean(oldUsername && oldUsername !== normalizedUsername);

  if (!renaming) {
    const portfolioRef = doc(firestore, "portfolios", nextDoc.ownerId);
    const usernameRef = doc(firestore, "usernames", normalizedUsername);
    await setDoc(
      usernameRef,
      {
        uid: nextDoc.ownerId,
        published: nextDoc.published,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
    await setDoc(
      portfolioRef,
      {
        ownerId: nextDoc.ownerId,
        username: normalizedUsername,
        published: nextDoc.published,
        theme: nextDoc.theme,
        content: nextDoc.content,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  } else {
    await runTransaction(firestore, async (tx) => {
      const newRef = doc(firestore, "usernames", normalizedUsername);
      const newSnap = await tx.get(newRef);
      if (newSnap.exists() && newSnap.data()?.uid !== nextDoc.ownerId) {
        throw new Error("That username is already taken.");
      }

      const portfolioRef = doc(firestore, "portfolios", nextDoc.ownerId);
      tx.set(newRef, {
        uid: nextDoc.ownerId,
        published: nextDoc.published,
        updatedAt: serverTimestamp(),
      });
      tx.set(
        portfolioRef,
        {
          ownerId: nextDoc.ownerId,
          username: normalizedUsername,
          published: nextDoc.published,
          theme: nextDoc.theme,
          content: nextDoc.content,
          updatedAt: serverTimestamp(),
        },
        { merge: true }
      );
      if (oldUsername) {
        tx.delete(doc(firestore, "usernames", oldUsername));
      }
    });
  }

  clearLocalDraft(nextDoc.ownerId);
  return nextDoc;
}

export async function getPublicPortfolioByUsername(
  username: string
): Promise<PortfolioDocument | null> {
  const normalized = username.trim().toLowerCase();
  if (!normalized) return null;

  if (!isFirebaseConfigured || !db) {
    const local = readLocalPortfolio();
    if (!local) {
      if (normalized === DEMO_USERNAME) return getDemoPortfolio();
      return null;
    }
    if (local.username === normalized && local.published) return local;
    return null;
  }

  const uSnap = await getDoc(doc(db, "usernames", normalized));
  if (!uSnap.exists()) return null;
  const { uid, published } = uSnap.data() as { uid?: string; published?: boolean };
  if (!uid || !published) return null;

  const pSnap = await getDoc(doc(db, "portfolios", uid));
  if (!pSnap.exists()) return null;
  const raw = pSnap.data();
  if (!raw.published) return null;

  return {
    ownerId: raw.ownerId,
    username: raw.username,
    published: Boolean(raw.published),
    theme: raw.theme,
    content: raw.content,
    createdAt: toIsoString(raw.createdAt),
    updatedAt: toIsoString(raw.updatedAt),
  };
}

export async function deletePortfolioUsername(username: string) {
  if (!isFirebaseConfigured || !db) return;
  await deleteDoc(doc(db, "usernames", username.trim().toLowerCase()));
}

export async function deletePortfolioData(ownerUid: string, username: string) {
  clearLocalDraft(ownerUid);
  if (!isFirebaseConfigured || !db) {
    localStorage.removeItem(LOCAL_PORTFOLIO_KEY);
    localStorage.removeItem(LOCAL_PUBLIC_MAP_KEY);
    localStorage.removeItem(LOCAL_MESSAGES_KEY);
    localStorage.removeItem(LOCAL_STATS_KEY);
    return;
  }

  // Delete messages subcollection first (owner-only)
  try {
    const msgsSnap = await getDocs(
      collection(db, "portfolios", ownerUid, "messages")
    );
    await Promise.all(msgsSnap.docs.map((d) => deleteDoc(d.ref)));
  } catch {
    // Ignore if messages rules aren't deployed yet
  }

  try {
    await deleteDoc(doc(db, "portfolios", ownerUid, "stats", "overview"));
  } catch {
    // Ignore if stats doc does not exist
  }

  if (username.trim()) {
    await deleteDoc(doc(db, "usernames", username.trim().toLowerCase()));
  }
  await deleteDoc(doc(db, "portfolios", ownerUid));
}

// ---------- Contact Form Messages ----------

function readLocalMessages(): ContactMessage[] {
  try {
    const raw = localStorage.getItem(LOCAL_MESSAGES_KEY);
    return raw ? (JSON.parse(raw) as ContactMessage[]) : [];
  } catch {
    return [];
  }
}

function writeLocalMessages(msgs: ContactMessage[]) {
  localStorage.setItem(LOCAL_MESSAGES_KEY, JSON.stringify(msgs));
}

export async function sendContactMessage(
  ownerUid: string,
  input: { name: string; email: string; subject: string; message: string }
): Promise<void> {
  const name = input.name.trim();
  const email = input.email.trim();
  const subject = input.subject.trim().slice(0, 200);
  const message = input.message.trim();

  if (!name || name.length > 120) {
    throw new Error("Please enter your name (max 120 characters).");
  }
  if (!email || !isValidEmailOrEmpty(email)) {
    throw new Error("Please enter a valid email address.");
  }
  if (!message || message.length > 3000) {
    throw new Error("Please enter a message (max 3000 characters).");
  }

  if (!isFirebaseConfigured || !db) {
    const next: ContactMessage = {
      id: makeId("msg"),
      name,
      email,
      subject,
      message,
      read: false,
      createdAt: new Date().toISOString(),
    };
    writeLocalMessages([next, ...readLocalMessages()]);
    return;
  }

  await addDoc(collection(db, "portfolios", ownerUid, "messages"), {
    name,
    email,
    subject,
    message,
    read: false,
    createdAt: serverTimestamp(),
  });
}

export async function listContactMessages(
  ownerUid: string
): Promise<ContactMessage[]> {
  if (!isFirebaseConfigured || !db) {
    return readLocalMessages();
  }

  const q = query(
    collection(db, "portfolios", ownerUid, "messages"),
    orderBy("createdAt", "desc")
  );
  const snap = await getDocs(q);
  return snap.docs.map((d) => {
    const raw = d.data();
    return {
      id: d.id,
      name: String(raw.name ?? ""),
      email: String(raw.email ?? ""),
      subject: String(raw.subject ?? ""),
      message: String(raw.message ?? ""),
      read: Boolean(raw.read),
      createdAt: toIsoString(raw.createdAt),
    };
  });
}

export async function markMessageRead(
  ownerUid: string,
  messageId: string,
  read: boolean
): Promise<void> {
  if (!isFirebaseConfigured || !db) {
    writeLocalMessages(
      readLocalMessages().map((m) => (m.id === messageId ? { ...m, read } : m))
    );
    return;
  }
  await updateDoc(doc(db, "portfolios", ownerUid, "messages", messageId), {
    read,
  });
}

export async function deleteContactMessage(
  ownerUid: string,
  messageId: string
): Promise<void> {
  if (!isFirebaseConfigured || !db) {
    writeLocalMessages(readLocalMessages().filter((m) => m.id !== messageId));
    return;
  }
  await deleteDoc(doc(db, "portfolios", ownerUid, "messages", messageId));
}

// ---------- Portfolio View & Click Analytics ----------

const EMPTY_STATS: PortfolioStats = {
  views: 0,
  projectClicks: 0,
  resumeClicks: 0,
};

function readLocalStats(): PortfolioStats {
  try {
    const raw = localStorage.getItem(LOCAL_STATS_KEY);
    if (!raw) return { ...EMPTY_STATS };
    const parsed = JSON.parse(raw) as Partial<PortfolioStats>;
    return {
      views: Number(parsed.views ?? 0),
      projectClicks: Number(parsed.projectClicks ?? 0),
      resumeClicks: Number(parsed.resumeClicks ?? 0),
      lastViewedAt: parsed.lastViewedAt,
    };
  } catch {
    return { ...EMPTY_STATS };
  }
}

export async function getPortfolioStats(
  ownerUid: string
): Promise<PortfolioStats> {
  if (!isFirebaseConfigured || !db) {
    return readLocalStats();
  }
  const snap = await getDoc(doc(db, "portfolios", ownerUid, "stats", "overview"));
  if (!snap.exists()) return { ...EMPTY_STATS };
  const raw = snap.data();
  return {
    views: Number(raw.views ?? 0),
    projectClicks: Number(raw.projectClicks ?? 0),
    resumeClicks: Number(raw.resumeClicks ?? 0),
    lastViewedAt: raw.lastViewedAt ? toIsoString(raw.lastViewedAt) : undefined,
  };
}

export async function recordPortfolioEvent(
  ownerUid: string,
  kind: "view" | "project" | "resume"
): Promise<void> {
  if (!ownerUid) return;

  // Deduplicate page views per browser tab session
  if (kind === "view") {
    const key = `pm_viewed_${ownerUid}`;
    if (sessionStorage.getItem(key) === "1") return;
    sessionStorage.setItem(key, "1");
  }

  if (!isFirebaseConfigured || !db) {
    const curr = readLocalStats();
    const next: PortfolioStats = {
      views: curr.views + (kind === "view" ? 1 : 0),
      projectClicks: curr.projectClicks + (kind === "project" ? 1 : 0),
      resumeClicks: curr.resumeClicks + (kind === "resume" ? 1 : 0),
      lastViewedAt: new Date().toISOString(),
    };
    localStorage.setItem(LOCAL_STATS_KEY, JSON.stringify(next));
    return;
  }

  const firestore = db;
  const statsRef = doc(firestore, "portfolios", ownerUid, "stats", "overview");
  try {
    await runTransaction(firestore, async (tx) => {
      const snap = await tx.get(statsRef);
      if (!snap.exists()) {
        tx.set(statsRef, {
          views: kind === "view" ? 1 : 0,
          projectClicks: kind === "project" ? 1 : 0,
          resumeClicks: kind === "resume" ? 1 : 0,
          lastViewedAt: serverTimestamp(),
        });
      } else {
        const raw = snap.data();
        const currViews = Number(raw.views ?? 0);
        const currProj = Number(raw.projectClicks ?? 0);
        const currRes = Number(raw.resumeClicks ?? 0);
        tx.update(statsRef, {
          views: currViews + (kind === "view" ? 1 : 0),
          projectClicks: currProj + (kind === "project" ? 1 : 0),
          resumeClicks: currRes + (kind === "resume" ? 1 : 0),
          lastViewedAt: serverTimestamp(),
        });
      }
    });
  } catch {
    // Non-critical analytics failure (e.g. rules not updated yet)
  }
}
