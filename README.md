# Portfolio Studio — Multi-User Portfolio Maker

A dark-mode portfolio builder powered by **React, Vite, Tailwind CSS v4, TypeScript, Firebase Auth, and Cloud Firestore**. Anyone can sign up, claim a unique handle (`/p/username`), manage their content from the Admin Studio dashboard, customize across 12 templates and 6 distinct layouts, receive contact inquiries, track portfolio views, and publish instantly.

## Features

- **Admin Studio Dashboard (`/dashboard`)** — Obsidian Emerald dark-mode studio:
  - **Overview:** Portfolio analytics strip (Total Views, Project Clicks, Resume Clicks, Unread Messages), live stats, quick actions, and public URL card.
  - **Projects:** Search, featured/standard filter, duplicate, reorder up/down, modal editor with image upload (Cloudinary unsigned or HTTPS URL), tags, image fit, background color, and year.
  - **Experience:** Work, internship, and open-source timeline CRUD with current-role badge and reordering.
  - **Credentials:** Certificates & Achievements CRUD with filters, verification links, and reordering.
  - **Skills & Tools:** Editable, reorderable categories with comma-separated skill chips.
  - **Messages:** Built-in inbox for visitor contact form submissions with All/Unread filters, read toggles, reply links, and delete confirmations.
  - **Profile & Bio:** Profile photo/avatar upload, monogram, status badge, hero headline/bio, about paragraphs, education, email, resume link, GitHub, LinkedIn, plus up to 10 extra social links (X/Twitter, YouTube, LeetCode, CodePen, Instagram, Website, Custom).
  - **Theme & Design:** **12 templates** across **6 layouts** (`Left Aligned`, `Centered`, `Bento Grid`, `Split Sidebar`, `Newspaper`, `Showcase Split`), custom accent swatches + hex picker, 4 font pairings, 4 card styles, corner radius, background pattern, and embedded Desktop/Mobile live preview.
  - **Settings & Sync:** Live debounced `/p/username` availability check, publish/private toggle, copy link, JSON export/import, Start Blank, and Delete Portfolio & Account.
- **Public Portfolios (`/p/:username`, `/u/:username` redirect)**, **Sample Portfolio (`/example`)**, and **Draft Preview (`/preview`)** with dynamic `<title>`/meta descriptions, mobile menu, auto-contrast accents, project search/tag filtering, and built-in contact form.
- **Security:** [firestore.rules](firestore.rules) with owner-only writes, reserved username checks, schema/type validation, parent-gated public contact messages, and `+1`-only analytics counters.
- **SPA Routing:** Ready for both **Firebase Hosting** (`firebase.json`) and **Netlify** (`netlify.toml` + `public/_redirects`).

## Quick Start

```bash
npm install
npm run dev
```

## Environment Variables

Copy `.env.example` to `.env`:
- **Required for cloud accounts:** `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID`.
- **Optional free image uploads (Cloudinary):** `VITE_CLOUDINARY_CLOUD_NAME` and `VITE_CLOUDINARY_UPLOAD_PRESET` (unsigned upload preset).

## Deploy

```bash
npx -y firebase-tools@latest deploy --only firestore:rules
npm run build
npx -y firebase-tools@latest deploy --only hosting
```
