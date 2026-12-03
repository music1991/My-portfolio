import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLocation, useSearchParams } from "react-router-dom";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowRight,
  BookOpen,
  BrainCircuit,
  Calendar,
  Clock,
  Code,
  FlaskConical,
  LayoutGrid,
  Layers,
  Star,
  Users,
  X,
  type LucideIcon,
} from "lucide-react";
import { useLanguage } from "../context/Language";
import AboutSidebar, { type SidebarItem } from "../components/AboutSidebar";
import { ReadingProgress } from "../components/blog/ReadingProgress";
import { PostToc } from "../components/blog/PostToc";
import { TddCover } from "../components/blog/covers/TddCover";
import { useActiveHeading, type Heading } from "../components/blog/useActiveHeading";
import { BLOG_CATEGORIES, BLOG_POSTS, parseBody, type BlogCategory, type BlogPost, type BodyBlock } from "../entities/lib/blog";

/** Static class strings per category, so Tailwind keeps them in the build. */
const CATEGORY_STYLE: Record<BlogCategory, { icon: LucideIcon; cover: string; text: string; pill: string }> = {
  architecture: {
    icon: Layers,
    cover: "from-indigo-500/25 via-sky-500/10 to-transparent",
    text: "text-indigo-500",
    pill: "bg-indigo-500/10 text-indigo-500 border-indigo-500/20",
  },
  ai: {
    icon: BrainCircuit,
    cover: "from-violet-500/25 via-fuchsia-500/10 to-transparent",
    text: "text-violet-500",
    pill: "bg-violet-500/10 text-violet-500 border-violet-500/20",
  },
  frontend: {
    icon: Code,
    cover: "from-sky-500/25 via-cyan-400/10 to-transparent",
    text: "text-sky-500",
    pill: "bg-sky-500/10 text-sky-500 border-sky-500/20",
  },
  practice: {
    icon: Users,
    cover: "from-emerald-500/25 via-teal-400/10 to-transparent",
    text: "text-emerald-500",
    pill: "bg-emerald-500/10 text-emerald-500 border-emerald-500/20",
  },
};

/** Query param that opens a post in the reading tab: /blog?nota=tdd */
const POST_PARAM = "nota";
const postAnchor = (id: string) => `post-${id}`;

/** Custom cover art per post; posts without one get the category icon. */
const COVERS: Record<string, React.FC<{ className?: string }>> = { tdd: TddCover };
const TABS_ID = "blog-tabs";

const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

const Cover: React.FC<{ postId: string; category: BlogCategory; label: string; large?: boolean }> = ({ postId, category, label, large }) => {
  const style = CATEGORY_STYLE[category];
  const Icon = style.icon;
  const Art = COVERS[postId];
  return (
    <div
      role="img"
      aria-label={label}
      className={`relative overflow-hidden bg-gradient-to-br ${style.cover} ${large ? "h-52 md:h-full min-h-[13rem]" : "h-36"}`}
    >
      {/* Dot grid */}
      <div className="absolute inset-0 opacity-40 [background-image:radial-gradient(rgb(var(--color-foreground)/0.18)_1px,transparent_1px)] [background-size:16px_16px] [mask-image:linear-gradient(to_bottom,black,transparent)]" />
      {Art ? (
        <Art className="absolute inset-0 w-full h-full p-4 text-foreground transition-transform duration-500 group-hover:scale-[1.03]" />
      ) : (
        <Icon
          className={`absolute -right-4 -bottom-6 ${large ? "w-44 h-44" : "w-28 h-28"} ${style.text} opacity-20 transition-transform duration-500 group-hover:rotate-6 group-hover:scale-110`}
          strokeWidth={1.25}
          aria-hidden="true"
        />
      )}
    </div>
  );
};

type FormatDate = (iso: string) => string;

const PostMeta: React.FC<{ post: BlogPost; formatDate: FormatDate }> = ({ post, formatDate }) => {
  const { t } = useLanguage();
  return (
    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-muted-foreground font-mono">
      <span className="inline-flex items-center gap-1.5">
        <Calendar className="w-3.5 h-3.5" aria-hidden="true" />
        <time dateTime={post.date}>{formatDate(post.date)}</time>
      </span>
      <span className="inline-flex items-center gap-1.5">
        <Clock className="w-3.5 h-3.5" aria-hidden="true" />
        {t("blog.readTime").replace("{minutes}", String(post.readMinutes))}
      </span>
    </div>
  );
};

const Tags: React.FC<{ tags: string[] }> = ({ tags }) => (
  <div className="flex flex-wrap gap-2">
    {tags.map((tag) => (
      <span key={tag} className="px-2.5 py-0.5 text-xs text-accent rounded-full border border-border">
        #{tag}
      </span>
    ))}
  </div>
);

/** Call to action to the post's interactive companion page. */
const InteractiveLink: React.FC<{ href: string; compact?: boolean }> = ({ href, compact }) => {
  const { t } = useLanguage();
  if (compact)
    return (
      <a
        href={href}
        target="_blank"
        rel="noopener"
        className="inline-flex items-center gap-2 min-h-[44px] text-sm font-semibold text-accent hover:gap-3 transition-all duration-300"
      >
        <FlaskConical className="w-4 h-4" aria-hidden="true" />
        {t("blog.interactive.cta")}
      </a>
    );
  return (
    <div className="rounded-xl border border-accent/40 bg-accent/5 p-5 md:p-6">
      <p className="flex items-center gap-2 font-semibold text-card-foreground">
        <FlaskConical className="w-5 h-5 text-accent" aria-hidden="true" />
        {t("blog.interactive.title")}
      </p>
      <p className="mt-2 text-sm text-muted-foreground leading-relaxed">{t("blog.interactive.text")}</p>
      <a
        href={href}
        target="_blank"
        rel="noopener"
        className="mt-4 inline-flex items-center gap-2 min-h-[44px] px-5 rounded-lg bg-accent text-accent-foreground font-semibold text-sm transition-all duration-300 hover:gap-3 hover:shadow-lg hover:shadow-accent/25"
      >
        {t("blog.interactive.cta")}
        <ArrowRight className="w-4 h-4" aria-hidden="true" />
      </a>
    </div>
  );
};

/** Grid card. Every card in a row has the same height; the full article opens in the reading tab. */
const PostCard: React.FC<{ post: BlogPost; featured?: boolean; formatDate: FormatDate; onOpen: () => void }> = ({
  post,
  featured,
  formatDate,
  onOpen,
}) => {
  const { t } = useLanguage();
  const base = `blog.posts.${post.id}`;

  return (
    <article
      id={postAnchor(post.id)}
      className={`group h-full scroll-mt-24 overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition-all duration-300 hover:shadow-lg hover:border-accent/50 hover:-translate-y-0.5 ${
        featured ? "md:grid md:grid-cols-[2fr_3fr]" : "flex flex-col"
      }`}
    >
      <Cover postId={post.id} category={post.category} label={t(`${base}.title`)} large={featured} />

      <div className={`flex flex-col flex-1 ${featured ? "p-6 md:p-10" : "p-6"}`}>
        <PostMeta post={post} formatDate={formatDate} />

        <h3
          className={`mt-3 font-bold text-card-foreground leading-snug transition-colors group-hover:text-accent ${
            featured ? "text-2xl md:text-3xl" : "text-lg line-clamp-2 min-h-[2.75em]"
          }`}
        >
          {t(`${base}.title`)}
        </h3>
        <p className={`mt-3 text-muted-foreground leading-relaxed ${featured ? "md:text-lg" : "text-sm line-clamp-3"}`}>
          {t(`${base}.excerpt`)}
        </p>

        <div className="mt-4">
          <Tags tags={post.tags} />
        </div>

        <div className="mt-auto pt-6 flex flex-wrap items-center gap-x-6 gap-y-1">
          <button
            type="button"
            onClick={onOpen}
            className="inline-flex items-center gap-2 min-h-[44px] text-sm font-semibold text-foreground hover:text-accent transition-all duration-300 hover:gap-3 cursor-pointer"
          >
            {t("blog.readMore")}
            <ArrowRight className="w-4 h-4" aria-hidden="true" />
          </button>
          {post.interactive && <InteractiveLink href={post.interactive} compact />}
        </div>
      </div>
    </article>
  );
};

const PostBody: React.FC<{ blocks: BodyBlock[] }> = ({ blocks }) => (
  <div className="space-y-5">
    {blocks.map((block, i) => {
      if (block.type === "heading")
        return (
          <h2 key={block.id} id={block.id} className="scroll-mt-28 pt-6 text-2xl md:text-[1.75rem] font-bold leading-tight text-foreground">
            {block.text}
          </h2>
        );
      if (block.type === "list")
        return (
          <ul key={i} className="list-disc pl-6 space-y-2 marker:text-accent">
            {block.items.map((item, j) => (
              <li key={j}>{item}</li>
            ))}
          </ul>
        );
      return <p key={i}>{block.text}</p>;
    })}
  </div>
);

/** Reading tab: header, collapsible index on small screens, sticky index on large ones, progress bar on top. */
const PostReader: React.FC<{ post: BlogPost; formatDate: FormatDate; onBack: () => void }> = ({ post, formatDate, onBack }) => {
  const { t } = useLanguage();
  const base = `blog.posts.${post.id}`;
  const blocks = useMemo(() => parseBody(t(`${base}.body`)), [t, base]);
  const headings = useMemo<Heading[]>(
    () => blocks.flatMap((b) => (b.type === "heading" ? [{ id: b.id, text: b.text }] : [])),
    [blocks]
  );
  const [active, setActive] = useActiveHeading(headings);

  const navigate = useCallback(
    (id: string) => {
      document.getElementById(id)?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" });
      setActive(id);
    },
    [setActive]
  );

  // The tab title follows the post while it's open.
  useEffect(() => {
    const previous = document.title;
    document.title = `${t(`${base}.title`)} | Sebastián Soraire`;
    return () => {
      document.title = previous;
    };
  }, [t, base]);

  return (
    <motion.article
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      aria-labelledby="blog-reader-title"
    >
      <ReadingProgress />

      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 min-h-[44px] text-sm font-medium text-muted-foreground hover:text-accent transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        {t("blog.reader.back")}
      </button>

      <header className="mt-4 max-w-[72ch]">
        <h1
          id="blog-reader-title"
          className="font-bold tracking-tight text-foreground leading-[1.1] [overflow-wrap:anywhere]"
          style={{ fontSize: "clamp(2rem, 1.25rem + 3vw, 3.25rem)" }}
        >
          {t(`${base}.title`)}
        </h1>
        <p className="mt-4 text-lg leading-8 text-muted-foreground">{t(`${base}.excerpt`)}</p>
        <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3">
          <PostMeta post={post} formatDate={formatDate} />
          <Tags tags={post.tags} />
        </div>
      </header>

      {headings.length > 0 && (
        <div className="mt-8 max-w-[72ch] lg:hidden">
          <PostToc variant="collapsible" headings={headings} active={active} onNavigate={navigate} />
        </div>
      )}

      <div className="mt-8 lg:mt-12 lg:grid lg:grid-cols-[minmax(0,72ch)_260px] lg:justify-between lg:gap-14">
        <div className="min-w-0 max-w-[72ch] text-[1.0625rem] md:text-[1.125rem] leading-8 text-foreground/90 break-words">
          <PostBody blocks={blocks} />
          {post.interactive && (
            <div className="mt-10">
              <InteractiveLink href={post.interactive} />
            </div>
          )}
          <div className="mt-10 pt-6 border-t border-border">
            <button
              type="button"
              onClick={onBack}
              className="inline-flex items-center gap-2 min-h-[44px] text-sm font-semibold text-foreground hover:text-accent transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
              {t("blog.reader.back")}
            </button>
          </div>
        </div>

        <aside className="hidden lg:block">
          <div className="sticky top-28 space-y-8">
            {headings.length > 0 && <PostToc variant="sidebar" headings={headings} active={active} onNavigate={navigate} />}
            {post.interactive && (
              <div className="rounded-xl border border-border bg-card p-4">
                <p className="text-sm text-muted-foreground leading-relaxed">{t("blog.interactive.text")}</p>
                <InteractiveLink href={post.interactive} compact />
              </div>
            )}
          </div>
        </aside>
      </div>
    </motion.article>
  );
};

/** "All notes" tab + one tab for the open (or last opened) post. */
const BlogTabs: React.FC<{
  tabPost: BlogPost | null;
  reading: boolean;
  onList: () => void;
  onRead: (post: BlogPost) => void;
  onClose: () => void;
}> = ({ tabPost, reading, onList, onRead, onClose }) => {
  const { t } = useLanguage();
  const tabClass = (selected: boolean) =>
    `inline-flex items-center gap-2 min-h-[44px] px-4 text-sm font-semibold border-b-2 -mb-px transition-colors cursor-pointer ${
      selected ? "border-accent text-foreground" : "border-transparent text-muted-foreground hover:text-foreground"
    }`;

  return (
    <div id={TABS_ID} className="scroll-mt-20 border-b border-border">
      <div role="tablist" aria-label={t("blog.reader.tabs")} className="flex items-end gap-1">
        <button type="button" role="tab" aria-selected={!reading} onClick={onList} className={`${tabClass(!reading)} shrink-0`}>
          <LayoutGrid className="w-4 h-4" aria-hidden="true" />
          {t("blog.reader.all")}
        </button>
        {tabPost && (
          <div className={`${tabClass(reading)} pr-1 min-w-0`}>
            <button
              type="button"
              role="tab"
              aria-selected={reading}
              onClick={() => onRead(tabPost)}
              className="inline-flex items-center gap-2 min-w-0 min-h-[44px] cursor-pointer"
            >
              <BookOpen className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="truncate max-w-[16rem] sm:max-w-[24rem]">{t(`blog.posts.${tabPost.id}.title`)}</span>
            </button>
            <button
              type="button"
              onClick={onClose}
              aria-label={t("blog.readLess")}
              title={t("blog.readLess")}
              className="grid place-items-center w-9 h-9 shrink-0 rounded-full text-muted-foreground hover:text-foreground hover:bg-accent/10 transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

const BlogPage: React.FC = () => {
  const { t, language } = useLanguage();
  const { hash } = useLocation();
  const [params, setParams] = useSearchParams();

  const openId = params.get(POST_PARAM);
  const openPost = BLOG_POSTS.find((p) => p.id === openId) ?? null;
  const reading = openPost !== null;

  // Keeps the post's tab visible after going back to the list, until it's closed.
  const [tabPost, setTabPost] = useState<BlogPost | null>(openPost);
  useEffect(() => {
    if (openPost) setTabPost(openPost);
  }, [openPost]);

  const scrollToTabs = () => {
    requestAnimationFrame(() =>
      document.getElementById(TABS_ID)?.scrollIntoView({ behavior: prefersReducedMotion() ? "auto" : "smooth", block: "start" })
    );
  };

  const openReader = (post: BlogPost) => {
    setParams({ [POST_PARAM]: post.id });
    scrollToTabs();
  };
  const showList = () => {
    setParams({});
    scrollToTabs();
  };
  const closeTab = () => {
    setTabPost(null);
    if (reading) showList();
  };

  // Links like /blog#post-<id>: the SPA navigation doesn't scroll by itself
  const didScroll = useRef(false);
  useEffect(() => {
    if (!hash || reading || didScroll.current) return;
    didScroll.current = true;
    document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, [hash, reading]);

  // Opening a post from a shared link lands on the tabs, not on the page hero.
  useEffect(() => {
    if (reading) document.getElementById(TABS_ID)?.scrollIntoView({ block: "start" });
    // Only on first load: later changes scroll through openReader/showList.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const formatDate = useMemo(() => {
    const fmt = new Intl.DateTimeFormat(language === "es" ? "es-AR" : "en-US", {
      day: "numeric",
      month: "short",
      year: "numeric",
      timeZone: "UTC",
    });
    return (iso: string) => fmt.format(new Date(iso));
  }, [language]);

  const featured = BLOG_POSTS.find((p) => p.featured);

  const groups = useMemo(
    () =>
      BLOG_CATEGORIES.map((category) => ({
        category,
        posts: BLOG_POSTS.filter((p) => p.category === category && p !== featured),
      })).filter((g) => g.posts.length > 0),
    [featured]
  );

  const [sidebarOpen, setSidebarOpen] = useState(
    () => typeof window !== "undefined" && window.matchMedia("(min-width: 1024px)").matches
  );

  const sidebarItems = useMemo<SidebarItem[]>(
    () => [
      ...(featured
        ? [{
            id: "featured",
            label: t("blog.featured"),
            children: [{ id: postAnchor(featured.id), label: t(`blog.posts.${featured.id}.title`) }],
          }]
        : []),
      ...groups.map((g) => ({
        id: `category-${g.category}`,
        label: t(`blog.categories.${g.category}`),
        children: g.posts.map((p) => ({ id: postAnchor(p.id), label: t(`blog.posts.${p.id}.title`) })),
      })),
    ],
    [t, featured, groups]
  );

  const showSidebar = !reading && sidebarItems.length > 1;

  return (
    <main className="min-h-screen bg-background text-foreground font-sans">
      {/* The journal header only introduces the list: while reading, the article starts below the navbar. */}
      {!reading && (
        <header className="relative overflow-hidden text-center pt-32 pb-14 px-6 bg-gradient-to-r from-primary to-accent text-primary-foreground shadow-md">
          <div className="absolute inset-0 opacity-20 [background-image:radial-gradient(currentColor_1px,transparent_1px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_75%)]" />
          <div className="relative">
            <p className="font-mono text-xs tracking-[0.3em] uppercase opacity-80">{t("blog.kicker")}</p>
            <h1 className="mt-3 text-4xl md:text-5xl font-bold">
              {t("blog.title")}
              <span className="block mt-2 text-xl md:text-2xl font-medium italic opacity-85">{t("blog.titleNote")}</span>
            </h1>
            <p className="mt-4 max-w-2xl mx-auto text-lg opacity-90">{t("blog.subtitle")}</p>
            <p className="mt-4 font-mono text-xs opacity-70">
              {(BLOG_POSTS.length === 1 ? t("blog.countOne") : t("blog.count")).replace("{count}", String(BLOG_POSTS.length))}
            </p>
          </div>
        </header>
      )}

      {showSidebar && <AboutSidebar items={sidebarItems} open={sidebarOpen} onToggle={() => setSidebarOpen((o) => !o)} />}

      <div className={`transition-[padding] duration-300 ease-out ${showSidebar && sidebarOpen ? "lg:pr-64" : ""}`}>
        <div className={`${reading ? "max-w-6xl" : "max-w-5xl"} mx-auto px-6 md:px-10 ${reading ? "pt-28" : "pt-10"} pb-20`}>
          <BlogTabs tabPost={tabPost} reading={reading} onList={showList} onRead={openReader} onClose={closeTab} />

          <div className="pt-10" role="tabpanel">
            {openPost ? (
              <PostReader key={openPost.id} post={openPost} formatDate={formatDate} onBack={showList} />
            ) : (
              <div className="space-y-20">
                {featured && (
                  <section id="featured" className="scroll-mt-20">
                    <div className="flex items-center gap-3 mb-6">
                      <Star className="w-7 h-7 text-accent" aria-hidden="true" />
                      <h2 className="text-2xl font-semibold text-foreground">{t("blog.featured")}</h2>
                    </div>
                    <PostCard post={featured} featured formatDate={formatDate} onOpen={() => openReader(featured)} />
                  </section>
                )}

                {groups.map(({ category, posts }) => {
                  const Icon = CATEGORY_STYLE[category].icon;
                  return (
                    <section key={category} id={`category-${category}`} className="scroll-mt-20">
                      <div className="flex items-center gap-3 mb-6">
                        <Icon className={`w-7 h-7 ${CATEGORY_STYLE[category].text}`} aria-hidden="true" />
                        <h2 className="text-2xl font-semibold text-foreground">{t(`blog.categories.${category}`)}</h2>
                      </div>
                      <div className="grid sm:grid-cols-2 gap-6">
                        {posts.map((post) => (
                          <PostCard key={post.id} post={post} formatDate={formatDate} onOpen={() => openReader(post)} />
                        ))}
                      </div>
                    </section>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
};

export default BlogPage;
