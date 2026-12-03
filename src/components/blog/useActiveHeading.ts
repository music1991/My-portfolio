import { useEffect, useState } from "react";

export type Heading = { id: string; text: string };

/** Tracks the section currently being read, with a single IntersectionObserver. */
export const useActiveHeading = (headings: Heading[]) => {
  const [active, setActive] = useState<string>("");
  const idsKey = headings.map((h) => h.id).join(",");

  useEffect(() => {
    if (!idsKey || typeof IntersectionObserver === "undefined") return;
    const elements = idsKey
      .split(",")
      .map((id) => document.getElementById(id))
      .filter((el): el is HTMLElement => el !== null);

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((e) => e.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActive(visible[0].target.id);
      },
      { rootMargin: "-96px 0px -70% 0px" }
    );
    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, [idsKey]);

  return [active, setActive] as const;
};
