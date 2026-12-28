import React, { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Loader2 } from "lucide-react";
import {
  getPublicPortfolioByUsername,
  recordPortfolioEvent,
} from "../lib/portfolioService";
import type { PortfolioDocument } from "../types/portfolio";
import { PortfolioRenderer } from "../components/PortfolioRenderer";
import { useDocumentMeta } from "../lib/useDocumentMeta";

export const PublicPortfolioPage: React.FC = () => {
  const { username = "" } = useParams();
  const [portfolio, setPortfolio] = useState<PortfolioDocument | null>(null);
  const [loading, setLoading] = useState(true);

  useDocumentMeta(
    portfolio
      ? `${portfolio.content.profile.name}${portfolio.content.profile.role ? ` — ${portfolio.content.profile.role}` : ""}`
      : loading
        ? "Loading portfolio…"
        : "Portfolio Not Found — Portfolio Studio",
    portfolio?.content.profile.bio
  );

  useEffect(() => {
    let active = true;
    setLoading(true);
    getPublicPortfolioByUsername(username)
      .then((doc) => {
        if (active) {
          setPortfolio(doc);
          if (doc) {
            void recordPortfolioEvent(doc.ownerId, "view");
          }
        }
      })
      .catch(() => {
        if (active) setPortfolio(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [username]);

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-bg text-ink-muted">
        <div className="flex items-center gap-2.5 text-sm">
          <Loader2 className="h-4 w-4 animate-spin text-accent" />
          <span>Loading portfolio…</span>
        </div>
      </div>
    );
  }

  if (!portfolio) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center bg-bg px-4 text-center">
        <p className="font-mono text-xs uppercase tracking-widest text-accent">
          404
        </p>
        <h1 className="mt-2 font-display text-3xl font-bold text-ink">
          Portfolio not found
        </h1>
        <p className="mt-2 max-w-md text-sm text-ink-muted">
          No published portfolio exists at{" "}
          <code className="font-mono text-ink">/p/{username}</code>. It may be
          private or the handle hasn't been claimed yet.
        </p>
        <div className="mt-6 flex gap-3">
          <Link
            to="/"
            className="rounded-xl border border-white/12 px-4 py-2 text-xs font-medium text-ink hover:border-accent/40 hover:text-accent"
          >
            Back Home
          </Link>
          <Link
            to="/auth"
            className="rounded-xl bg-accent px-4 py-2 text-xs font-semibold text-bg hover:bg-accent-dim"
          >
            Claim /p/{username}
          </Link>
        </div>
      </div>
    );
  }

  return <PortfolioRenderer portfolio={portfolio} />;
};
