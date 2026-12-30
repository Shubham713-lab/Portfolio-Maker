import { useEffect } from "react";

const DEFAULT_TITLE = "Portlys — A Quiet Place to Publish Your Work";
const DEFAULT_DESC =
  "Craft, curate, and publish a distinctive developer portfolio from one calm editorial studio.";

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
