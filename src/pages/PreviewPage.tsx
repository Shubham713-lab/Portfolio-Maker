import React, { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import {
  getDemoPortfolio,
  getOrCreatePortfolio,
  loadLocalDraft,
} from "../lib/portfolioService";
import type { PortfolioDocument } from "../types/portfolio";
import { PortfolioRenderer } from "../components/PortfolioRenderer";
import { Loader2 } from "lucide-react";
import { useDocumentMeta } from "../lib/useDocumentMeta";

export const PreviewPage: React.FC = () => {
  const { user, loading: authLoading } = useAuth();
  const [portfolio, setPortfolio] = useState<PortfolioDocument | null>(null);
  const [loading, setLoading] = useState(true);

  useDocumentMeta(
    portfolio
      ? `Preview: ${portfolio.content.profile.name} — Portfolio Studio`
      : "Draft Preview — Portfolio Studio",
    portfolio?.content.profile.bio
  );

  useEffect(() => {
    if (authLoading) return;
    let active = true;

    const load = async () => {
      if (!user) {
        if (active) {
          setPortfolio(getDemoPortfolio());
          setLoading(false);
        }
        return;
      }

      const base = await getOrCreatePortfolio(
        user.uid,
        user.displayName,
        user.email
      );
      const draft = loadLocalDraft(user.uid);
      if (active) {
        if (draft && draft.content && draft.theme) {
          setPortfolio({
            ...base,
            username: draft.username ?? base.username,
            published:
              typeof draft.published === "boolean"
                ? draft.published
                : base.published,
            theme: draft.theme,
            content: draft.content,
          });
        } else {
          setPortfolio(base);
        }
        setLoading(false);
      }
    };

    load().catch(() => {
      if (active) setLoading(false);
    });

    return () => {
      active = false;
    };
  }, [user, authLoading]);

  if (loading || !portfolio) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-bg text-ink-muted">
        <Loader2 className="h-4 w-4 animate-spin text-accent" />
      </div>
    );
  }

  return <PortfolioRenderer portfolio={portfolio} isPreview />;
};
