import { useEffect, useMemo, useRef, useState } from "react";
import { useParams, Link, Navigate } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { getBlogBySlug, getRelatedBlogs } from "../data/blogs";
import "./BlogDetailPage.css";

const SITE = "https://dreamwayeducation.com";
const WA_NUMBER = "917087772511";

const longDate = (d) =>
  new Date(d).toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" });
const shortDate = (d) =>
  new Date(d).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });

const abs = (src) => (!src ? undefined : src.startsWith("http") ? src : `${SITE}${src}`);

/* Image with fallback so a broken path never shows ugly alt text */
function Cover({ src, alt, label, eager }) {
  const [failed, setFailed] = useState(false);
  if (!src || failed) {
    return (
      <div className="bd-fallback" role="img" aria-label={alt}>
        <span>{label}</span>
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      width="1200"
      height="630"
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      onError={() => setFailed(true)}
    />
  );
}

const I = ({ d, fill }) => (
  <svg viewBox="0 0 24 24" fill={fill ? "currentColor" : "none"} stroke={fill ? "none" : "currentColor"} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d={d} />
  </svg>
);
const ICON = {
  calendar: "M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z",
  clock: "M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z",
  arrow: "M5 12h14m0 0l-6-6m6 6l-6 6",
  link: "M10 14a5 5 0 007 0l3-3a5 5 0 00-7-7l-1 1M14 10a5 5 0 00-7 0l-3 3a5 5 0 007 7l1-1",
  list: "M4 6h16M4 12h16M4 18h10",
};
const WA_PATH =
  "M12 2a10 10 0 00-8.6 15.1L2 22l5-1.3A10 10 0 1012 2zm5.2 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.2-4.6-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.8s.7-2 1-2.2c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.3 0 .5l-.3.5-.4.4c-.1.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.2.1.8-.1 1.4z";

export default function BlogDetailPage() {
  const { slug } = useParams();
  const blog = getBlogBySlug(slug);

  const [progress, setProgress] = useState(0);
  const [activeId, setActiveId] = useState("");
  const tocListRef = useRef(null);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [slug]);

  /* Reading progress */
  useEffect(() => {
    const onScroll = () => {
      const h = document.documentElement;
      const max = h.scrollHeight - h.clientHeight;
      setProgress(max > 0 ? Math.min(100, (h.scrollTop / max) * 100) : 0);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [slug]);

  /* Add ids to h2s and build the table of contents */
  const { html, toc } = useMemo(() => {
    if (!blog?.content) return { html: "", toc: [] };
    try {
      const doc = new DOMParser().parseFromString(`<div id="r">${blog.content}</div>`, "text/html");
      const root = doc.getElementById("r");
      const used = new Set();
      const items = [];
      root.querySelectorAll("h2").forEach((h, i) => {
        let id =
          (h.textContent || "")
            .toLowerCase()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/^-+|-+$/g, "")
            .slice(0, 60) || `section-${i + 1}`;
        while (used.has(id)) id += "-x";
        used.add(id);
        h.id = id;
        items.push({ id, text: h.textContent });
      });
      return { html: root.innerHTML, toc: items };
    } catch {
      return { html: blog.content, toc: [] };
    }
  }, [blog]);

  /* Highlight current section in the TOC */
  useEffect(() => {
    if (!toc.length) return;
    const obs = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) setActiveId(visible[0].target.id);
      },
      { rootMargin: "-90px 0px -65% 0px" }
    );
    toc.forEach((t) => {
      const el = document.getElementById(t.id);
      if (el) obs.observe(el);
    });
    return () => obs.disconnect();
  }, [toc]);

  /* Keep the active TOC item in view inside the sidebar list (no page scroll) */
  useEffect(() => {
    const list = tocListRef.current;
    if (!list || !activeId) return;
    const active = list.querySelector("a.is-on");
    if (!active) return;
    const top = active.offsetTop - list.clientHeight / 2 + active.clientHeight / 2;
    list.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
  }, [activeId]);

  if (!blog) return <Navigate to="/blog" replace />;

  const related = getRelatedBlogs(blog) || [];
  const url = `${SITE}/blog/${blog.slug}`;
  const enc = encodeURIComponent;

  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        headline: blog.title,
        description: blog.metaDescription || blog.excerpt,
        image: abs(blog.image),
        datePublished: blog.date,
        dateModified: blog.updated || blog.date,
        author: { "@type": "Organization", name: blog.author || "Dreamway Education Team" },
        publisher: { "@type": "Organization", name: "Dreamway Education", url: SITE },
        mainEntityOfPage: url,
        keywords: (blog.tags || []).join(", "),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE },
          { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE}/blog` },
          { "@type": "ListItem", position: 3, name: blog.title, item: url },
        ],
      },
    ],
  };

  const waText = enc(`Hi Dreamway Education, I read "${blog.title}" and want to discuss my case.`);

  return (
    <div className="bd">
      <Helmet>
        <title>{blog.metaTitle}</title>
        <meta name="description" content={blog.metaDescription} />
        <link rel="canonical" href={url} />
        <meta property="og:title" content={blog.metaTitle} />
        <meta property="og:description" content={blog.metaDescription} />
        <meta property="og:type" content="article" />
        <meta property="og:url" content={url} />
        <meta property="og:image" content={abs(blog.image)} />
        <meta property="article:published_time" content={blog.date} />
        <meta property="article:author" content={blog.author} />
        <meta property="article:section" content={blog.category} />
        {blog.tags.map((tag) => (
          <meta key={tag} property="article:tag" content={tag} />
        ))}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={blog.metaTitle} />
        <meta name="twitter:description" content={blog.metaDescription} />
        <meta name="twitter:image" content={abs(blog.image)} />
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      </Helmet>

      <div className="bd-progress" aria-hidden="true">
        <span style={{ width: `${progress}%` }} />
      </div>

      {/* ============ HERO ============ */}
      <header className="bd-hero">
        <div className="bd-hero-glow" aria-hidden="true" />
        <div className="bd-wrap bd-hero-inner">
          <nav className="bd-crumbs" aria-label="Breadcrumb">
            <Link to="/">Home</Link>
            <span aria-hidden="true">/</span>
            <Link to="/blog">Blog</Link>
            <span aria-hidden="true">/</span>
            <span aria-current="page">{blog.category}</span>
          </nav>

          <span className="bd-badge">{blog.category}</span>
          <h1 className="bd-h1">{blog.title}</h1>
          <p className="bd-lead">{blog.excerpt}</p>

          <div className="bd-meta">
            <div className="bd-author">
              <span className="bd-avatar" aria-hidden="true">
                {(blog.author || "D").charAt(0)}
              </span>
              <span>{blog.author}</span>
            </div>
            <span className="bd-meta-item">
              <I d={ICON.calendar} />
              <time dateTime={blog.date}>{longDate(blog.date)}</time>
            </span>
            <span className="bd-meta-item">
              <I d={ICON.clock} />
              {blog.readTime}
            </span>
          </div>
        </div>
      </header>

      {/* ============ COVER ============ */}
      <div className="bd-wrap bd-cover-wrap">
        <figure className="bd-cover">
          <Cover src={blog.image} alt={blog.title} label={blog.category} eager />
        </figure>
      </div>

      {/* ============ BODY ============ */}
      <div className="bd-wrap bd-layout">
        <article className="bd-article">
          {toc.length > 1 && (
            <details className="bd-toc-mobile">
              <summary>
                <I d={ICON.list} />
                In this guide
              </summary>
              <ol>
                {toc.map((t) => (
                  <li key={t.id}>
                    <a href={`#${t.id}`}>{t.text}</a>
                  </li>
                ))}
              </ol>
            </details>
          )}

          <div className="bd-content" dangerouslySetInnerHTML={{ __html: html }} />

          <ul className="bd-tags" aria-label="Tags">
            {blog.tags.map((t) => (
              <li key={t}>#{t}</li>
            ))}
          </ul>

          {/* In-article CTA */}
          <section className="bd-cta" aria-labelledby="bd-cta-title">
            <div>
              <h2 id="bd-cta-title">Want a consultant to look at your case?</h2>
              <p>
                Dreamway Education’s visa consultants in Chandigarh will review your profile
                and tell you honestly which route fits.
              </p>
            </div>
            <div className="bd-cta-actions">
              <Link to="/contact" className="bd-btn bd-btn-orange">
                Book a free consultation
              </Link>
              <a
                className="bd-btn bd-btn-ghost"
                href={`https://wa.me/${WA_NUMBER}?text=${waText}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <I d={WA_PATH} fill />
                WhatsApp us
              </a>
            </div>
          </section>
        </article>

        {/* Sidebar */}
        <aside className="bd-side">
          {toc.length > 1 && (
            <nav className="bd-toc" aria-label="Table of contents">
              <h2>In this guide</h2>
              <ol ref={tocListRef}>
                {toc.map((t) => (
                  <li key={t.id}>
                    <a href={`#${t.id}`} className={activeId === t.id ? "is-on" : ""}>
                      {t.text}
                    </a>
                  </li>
                ))}
              </ol>
            </nav>
          )}

          <div className="bd-side-card">
            <h2>Free profile check</h2>
            <p>Send us your details on WhatsApp and a consultant will get back to you.</p>
            <a
              className="bd-btn bd-btn-orange"
              href={`https://wa.me/${WA_NUMBER}?text=${waText}`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <I d={WA_PATH} fill />
              Chat on WhatsApp
            </a>
            <a className="bd-side-phone" href="tel:+917087772511">
              or call +91 70877 72511
            </a>
          </div>
        </aside>
      </div>

      {/* ============ RELATED ============ */}
      {related.length > 0 && (
        <section className="bd-related" aria-labelledby="bd-related-title">
          <div className="bd-wrap">
            <h2 id="bd-related-title">Keep reading</h2>
            <div className="bd-related-grid">
              {related.map((r) => (
                <article key={r.id} className="bd-card">
                  <Link to={`/blog/${r.slug}`} className="bd-card-media" tabIndex={-1} aria-hidden="true">
                    <Cover src={r.image} alt={r.title} label={r.category} />
                    <span className="bd-badge bd-badge-float">{r.category}</span>
                  </Link>
                  <div className="bd-card-body">
                    <div className="bd-card-meta">
                      <time dateTime={r.date}>{shortDate(r.date)}</time>
                      <span>{r.readTime}</span>
                    </div>
                    <h3>
                      <Link to={`/blog/${r.slug}`}>{r.title}</Link>
                    </h3>
                    <p>{r.excerpt}</p>
                    <Link to={`/blog/${r.slug}`} className="bd-more">
                      Read guide
                      <I d={ICON.arrow} />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}