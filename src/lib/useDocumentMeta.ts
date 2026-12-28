import { useEffect } from "react";

const DEFAULT_TITLE =
  "Portfolio Studio — Build & Maintain Your Developer Portfolio";
const DEFAULT_DESC =
  "Create, customize, and publish your developer portfolio from one dark-mode Admin Studio dashboard.";

export function useDocumentMeta(title?: string, description?: string) {
  useEffect(() => {
    const prevTitle = document.title;
    document.title = title || DEFAULT_TITLE;

    let metaDesc = document.querySelector<HTMLMetaElement>(
      'meta[name="description"]'
    );
    const prevDesc = metaDesc?.content ?? DEFAULT_DESC;

    if (description) {
      if (!metaDesc) {
        metaDesc = document.createElement("meta");
        metaDesc.name = "description";
        document.head.appendChild(metaDesc);
      }
      metaDesc.content = description;
    }

    return () => {
      document.title = prevTitle;
      if (metaDesc && description) {
        metaDesc.content = prevDesc;
      }
    };
  }, [title, description]);
}
