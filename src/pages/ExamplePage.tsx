import React, { useMemo } from "react";
import { createDefaultPortfolio, DEMO_USER_ID, DEMO_USERNAME } from "../lib/defaults";
import { PortfolioRenderer } from "../components/PortfolioRenderer";
import { useDocumentMeta } from "../lib/useDocumentMeta";

export const ExamplePage: React.FC = () => {
  const sample = useMemo(
    () =>
      createDefaultPortfolio(
        DEMO_USER_ID,
        DEMO_USERNAME,
        "Alex Rivera",
        "alex@example.com"
      ),
    []
  );

  useDocumentMeta(
    `${sample.content.profile.name} — Example Portfolio`,
    sample.content.profile.bio
  );

  return <PortfolioRenderer portfolio={sample} isExample />;
};
