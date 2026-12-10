/**
 * Blog posts ("Diario de un ingeniero en tiempos de IA"). Metadata lives here; the texts (title, excerpt, body)
 * live in the locales under blog.posts.<id>, so every post exists in both languages.
 *
 * Body format (one block per line):
 *   "## Heading"  -> subheading
 *   "- item"      -> list item (consecutive items form one list)
 *   anything else -> paragraph
 */

export type BlogCategory = "architecture" | "ai" | "frontend" | "practice" | "security";

export interface BlogPost {
  id: string;
  /** ISO date, YYYY-MM-DD. */
  date: string;
  readMinutes: number;
  category: BlogCategory;
  tags: string[];
  featured?: boolean;
  /** Optional interactive companion page (served from /public). */
  interactive?: string;
}

export const BLOG_CATEGORIES: BlogCategory[] = ["architecture", "ai", "frontend", "practice", "security"];

export const BLOG_POSTS: BlogPost[] = [
  {
    id: "chequeos-seguridad",
    date: "2026-12-10",
    readMinutes: 6,
    category: "security",
    tags: ["Security", "Supply chain", "pnpm", "AI Agents"],
    interactive: "/labs/security.html",
  },
  {
    id: "tdd",
    date: "2026-12-03",
    readMinutes: 6,
    category: "practice",
    tags: ["TDD", "Testing", "AI Agents"],
    featured: true,
    interactive: "/labs/tdd.html",
  },
];

export type BodyBlock =
  | { type: "heading"; text: string; id: string }
  | { type: "paragraph"; text: string }
  | { type: "list"; items: string[] };

/** "Qué es TDD" -> "que-es-tdd": stable ids for the in-article index and #links. */
export const slugify = (text: string) =>
  text
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

export const parseBody = (body: string): BodyBlock[] => {
  const blocks: BodyBlock[] = [];
  const used = new Set<string>();
  for (const raw of body.split("\n")) {
    const line = raw.trim();
    if (!line) continue;
    if (line.startsWith("## ")) {
      const text = line.slice(3);
      const base = slugify(text) || "section";
      let id = base;
      for (let n = 2; used.has(id); n++) id = `${base}-${n}`;
      used.add(id);
      blocks.push({ type: "heading", text, id });
    } else if (line.startsWith("- ")) {
      const last = blocks[blocks.length - 1];
      if (last?.type === "list") last.items.push(line.slice(2));
      else blocks.push({ type: "list", items: [line.slice(2)] });
    } else {
      blocks.push({ type: "paragraph", text: line });
    }
  }
  return blocks;
};
