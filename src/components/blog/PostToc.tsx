import { useState, type MouseEvent } from "react";
import { ChevronDown } from "lucide-react";
import { useLanguage } from "../../context/Language";
import type { Heading } from "./useActiveHeading";

type Props = {
  headings: Heading[];
  active: string;
  onNavigate: (id: string) => void;
  variant: "sidebar" | "collapsible";
};

const TocList = ({ headings, active, onNavigate, compact }: Omit<Props, "variant"> & { compact?: boolean }) => {
  const go = (e: MouseEvent<HTMLAnchorElement>, id: string) => {
    e.preventDefault();
    onNavigate(id);
  };
  return (
    <ul className="border-l border-border">
      {headings.map((h) => {
        const isActive = h.id === active;
        return (
          <li key={h.id}>
            <a
              href={`#${h.id}`}
              onClick={(e) => go(e, h.id)}
              aria-current={isActive ? "location" : undefined}
              className={`-ml-px block border-l-2 pl-4 text-sm leading-snug transition-colors ${compact ? "py-2" : "py-1.5"} ${
                isActive
                  ? "border-accent text-accent font-semibold"
                  : "border-transparent text-muted-foreground hover:text-foreground hover:border-muted-foreground/50"
              }`}
            >
              {h.text}
            </a>
          </li>
        );
      })}
    </ul>
  );
};

/** In-article index: sticky on the right (lg and up) or a collapsible card above the text (smaller screens). */
export const PostToc = ({ variant, ...props }: Props) => {
  const { t } = useLanguage();
  const [open, setOpen] = useState(false);
  const label = t("blog.reader.toc");

  if (variant === "sidebar") {
    return (
      <nav aria-label={label} className="max-h-[calc(100vh-16rem)] overflow-y-auto pr-2">
        <p className="mb-3 text-sm font-semibold text-foreground">{label}</p>
        <TocList {...props} />
      </nav>
    );
  }

  return (
    <details
      open={open}
      onToggle={(e) => setOpen(e.currentTarget.open)}
      className="group rounded-2xl border border-border bg-card"
    >
      <summary className="flex min-h-[44px] cursor-pointer list-none items-center justify-between gap-4 px-5 py-3 text-sm font-semibold text-foreground [&::-webkit-details-marker]:hidden">
        {label}
        <ChevronDown className="w-5 h-5 transition-transform group-open:rotate-180" aria-hidden="true" />
      </summary>
      <nav aria-label={label} className="px-5 pb-5">
        <TocList
          {...props}
          compact
          onNavigate={(id) => {
            setOpen(false);
            props.onNavigate(id);
          }}
        />
      </nav>
    </details>
  );
};
