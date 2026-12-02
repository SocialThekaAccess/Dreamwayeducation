import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import { blogs, getCategories, getTags } from "../data/blogs";
import "./BlogsPage.css";

const SITE = "https://dreamwayeducation.com";

const formatDate = (d) =>
  new Date(d).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

/* Image with graceful fallback (broken image = nice gradient, not alt text) */
function CoverImage({ src, alt, category, eager = false }) {
  const [failed, setFailed] = useState(false);

  if (!src || failed) {
    return (
      <div className="bp-cover-fallback" role="img" aria-label={alt}>
        <span>{category}</span>
      </div>
    );
  }
  return (
    <img
      src={src}
      alt={alt}
      width="800"
      height="500"
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      onError={() => setFailed(true)}
    />
  );
}

const ArrowIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" d="M5 12h14m0 0l-6-6m6 6l-6 6" />
  </svg>
);
const ClockIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
  </svg>
);
const SearchIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <circle cx="11" cy="11" r="7" />
    <path strokeLinecap="round" d="M20 20l-3.5-3.5" />
  </svg>
);
const CloseIcon = () => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
  </svg>
);
const WhatsAppIcon = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
    <path d="M12 2a10 10 0 00-8.6 15.1L2 22l5-1.3A10 10 0 1012 2zm5.2 14.1c-.2.6-1.3 1.2-1.8 1.2-.5.1-1 .2-3.3-.7-2.8-1.2-4.6-4-4.7-4.2-.1-.2-1.1-1.5-1.1-2.8s.7-2 1-2.2c.2-.3.5-.3.7-.3h.5c.2 0 .4 0 .6.5l.8 2c.1.2.1.3 0 .5l-.3.5-.4.4c-.1.2-.3.3-.1.6.2.3.8 1.3 1.7 2.1 1.2 1 2.1 1.3 2.4 1.5.3.1.5.1.6-.1l.9-1.1c.2-.3.4-.2.6-.1l1.9.9c.3.1.5.2.5.3.1.2.1.8-.1 1.4z" />
  </svg>
);

export default function BlogsPage() {
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [selectedTag, setSelectedTag] = useState("All");
  const [query, setQuery] = useState("");
  const [showAllTags, setShowAllTags] = useState(false);
  const [leadVisa, setLeadVisa] = useState("Study Visa");
  const [leadCountry, setLeadCountry] = useState("Canada");

  const openWhatsApp = (e) => {
    e.preventDefault();
    const text = `Hi Dreamway Education, I want a free profile check for ${leadVisa} to ${leadCountry}.`;
    window.open(
      `https://wa.me/917087772511?text=${encodeURIComponent(text)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  const categories = ["All", ...getCategories()];
  const allTags = ["All", ...getTags()];
  const tags = showAllTags ? allTags : allTags.slice(0, 7);

  const isFiltering =
    selectedCategory !== "All" || selectedTag !== "All" || query.trim() !== "";

  const filteredBlogs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return blogs.filter((blog) => {
      const categoryMatch = selectedCategory === "All" || blog.category === selectedCategory;
      const tagMatch = selectedTag === "All" || blog.tags.includes(selectedTag);
      const searchMatch =
        !q ||
        blog.title.toLowerCase().includes(q) ||
        (blog.excerpt || "").toLowerCase().includes(q) ||
        blog.tags.some((t) => t.toLowerCase().includes(q));
      return categoryMatch && tagMatch && searchMatch;
    });
  }, [selectedCategory, selectedTag, query]);

  const clearAll = () => {
    setSelectedCategory("All");
    setSelectedTag("All");
    setQuery("");
  };

  // Featured post only when nothing is filtered
  const gridPosts = filteredBlogs;

  /* ---------- SEO structured data ---------- */
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Blog",
        "@id": `${SITE}/blog#blog`,
        url: `${SITE}/blog`,
        name: "Dreamway Education Blog",
        description:
          "Study visa, schooling visa and immigration guides from Dreamway Education, Chandigarh.",
        publisher: {
          "@type": "Organization",
          name: "Dreamway Education",
          url: SITE,
        },
        blogPost: blogs.map((b) => ({
          "@type": "BlogPosting",
          headline: b.title,
          url: `${SITE}/blog/${b.slug}`,
          datePublished: b.date,
          image: b.image ? (b.image.startsWith("http") ? b.image : `${SITE}${b.image}`) : undefined,
          description: b.excerpt,
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: SITE },
          { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE}/blog` },
        ],
      },
    ],
  };

  return (
    <div className="bp">
      <Helmet>
        <title>Study Abroad & Visa Guides 2026 | Dreamway Education Blog</title>
        <meta
          name="description"
          content="Expert guides on study visas, schooling visas, Canada 2026 rules (PAL, PGWP, study permits) and immigration advice from Dreamway Education, trusted visa consultants in Chandigarh."
        />
        <link rel="canonical" href={`${SITE}/blog`} />
        <meta property="og:type" content="website" />
        <meta property="og:title" content="Study Abroad & Visa Guides 2026 | Dreamway Education Blog" />
        <meta
          property="og:description"
          content="Canada study permits, PAL, PGWP and schooling visa guides by Chandigarh's visa experts."
        />
        <meta property="og:url" content={`${SITE}/blog`} />
        <meta name="twitter:card" content="summary_large_image" />
        <script type="application/ld+json">{JSON.stringify(jsonLd)}</script>
      </Helmet>

      {/* ================= HERO ================= */}
      <header className="bp-hero">
        <div className="bp-hero-glow" aria-hidden="true" />
        <div className="bp-wrap bp-hero-grid">
          <div className="bp-hero-copy">
            <nav className="bp-crumbs" aria-label="Breadcrumb">
              <Link to="/">Home</Link>
              <span aria-hidden="true">/</span>
              <span aria-current="page">Blog</span>
            </nav>

            <h1 className="bp-h1">Study abroad and visa guides, updated for 2026</h1>
            <p className="bp-lead">
              Canada study permits, PAL letters, PGWP and schooling visas, explained
              in plain language by the visa consultants at Dreamway Education, Chandigarh.
            </p>

            <div className="bp-search">
              <SearchIcon />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search guides: PAL, PGWP, study permit…"
                aria-label="Search articles"
              />
              {query && (
                <button type="button" onClick={() => setQuery("")} aria-label="Clear search">
                  <CloseIcon />
                </button>
              )}
            </div>
          </div>

          <aside className="bp-hero-card" aria-labelledby="bp-lead-title">
            <h2 id="bp-lead-title">Get a free profile check</h2>
            <p className="bp-hero-card-sub">
              Tell us what you’re planning and a consultant will review your case.
            </p>
            <form onSubmit={openWhatsApp} className="bp-lead-form">
              <label>
                <span>Visa type</span>
                <select value={leadVisa} onChange={(e) => setLeadVisa(e.target.value)}>
                  <option>Study Visa</option>
                  <option>Schooling Visa</option>
                  <option>Visitor Visa</option>
                  <option>Work Visa</option>
                  <option>PR</option>
                </select>
              </label>
              <label>
                <span>Country</span>
                <select value={leadCountry} onChange={(e) => setLeadCountry(e.target.value)}>
                  <option>Canada</option>
                  <option>Australia</option>
                  <option>United Kingdom</option>
                  <option>USA</option>
                  <option>New Zealand</option>
                  <option>Other</option>
                </select>
              </label>
              <button type="submit" className="bp-btn bp-btn-orange">
                <WhatsAppIcon />
                Continue on WhatsApp
              </button>
            </form>
          </aside>
        </div>
      </header>

      {/* ================= FILTERS ================= */}
      <section className="bp-filters" aria-label="Filter articles">
        <div className="bp-wrap">
          <div className="bp-filter-row">
            <div className="bp-chips" role="group" aria-label="Category">
              {categories.map((c) => (
                <button
                  key={c}
                  type="button"
                  aria-pressed={selectedCategory === c}
                  className={`bp-chip ${selectedCategory === c ? "is-on" : ""}`}
                  onClick={() => setSelectedCategory(c)}
                >
                  {c === "All" ? "All guides" : c}
                </button>
              ))}
            </div>

                      </div>

          {isFiltering && (
            <div className="bp-status">
              <span>Showing filtered results</span>
              <button type="button" className="bp-link-btn" onClick={clearAll}>
                Reset filters
              </button>
            </div>
          )}
        </div>
      </section>

      {/* ================= CONTENT ================= */}
      <main className="bp-main" id="bp-results">
        <div className="bp-wrap">
          {filteredBlogs.length === 0 ? (
            <div className="bp-empty">
              <h2>No guides match that search</h2>
              <p>Try a shorter keyword like “PAL”, or reset the filters to see every guide.</p>
              <button type="button" className="bp-btn bp-btn-dark" onClick={clearAll}>
                Show all guides
              </button>
            </div>
          ) : (
            <>
              {/* Grid */}
              {gridPosts.length > 0 && (
                <>
                  
                  <div className="bp-grid">
                    {gridPosts.map((blog) => (
                      <article key={blog.id} className="bp-card">
                        <Link
                          to={`/blog/${blog.slug}`}
                          className="bp-card-media"
                          tabIndex={-1}
                          aria-hidden="true"
                        >
                          <CoverImage src={blog.image} alt={blog.title} category={blog.category} />
                          <span className="bp-badge bp-badge-float">{blog.category}</span>
                        </Link>
                        <div className="bp-card-body">
                          <div className="bp-meta">
                            <time dateTime={blog.date}>{formatDate(blog.date)}</time>
                            <span className="bp-read">
                              <ClockIcon />
                              {blog.readTime}
                            </span>
                          </div>
                          <h3>
                            <Link to={`/blog/${blog.slug}`}>{blog.title}</Link>
                          </h3>
                          <p>{blog.excerpt}</p>
                          <ul className="bp-card-tags">
                            {blog.tags.slice(0, 3).map((t) => (
                              <li key={t}>#{t}</li>
                            ))}
                          </ul>
                          <Link to={`/blog/${blog.slug}`} className="bp-more">
                            Read guide
                            <ArrowIcon />
                          </Link>
                        </div>
                      </article>
                    ))}
                  </div>
                </>
              )}
            </>
          )}
        </div>
      </main>

      {/* ================= CTA ================= */}
      <section className="bp-cta" aria-labelledby="bp-cta-title">
        <div className="bp-wrap bp-cta-inner">
          <div>
            <h2 id="bp-cta-title">Not sure which visa fits your case?</h2>
            <p>
              Talk to a Dreamway consultant in Chandigarh. We handle study, schooling,
              visitor, work and PR visas, and we’ll tell you honestly what your chances look like.
            </p>
          </div>
          <div className="bp-cta-actions">
            <Link to="/contact" className="bp-btn bp-btn-orange">
              Book a free consultation
            </Link>
            <a
              href="https://wa.me/917087772511"
              className="bp-btn bp-btn-ghost"
              target="_blank"
              rel="noopener noreferrer"
            >
              <WhatsAppIcon />
              Chat on WhatsApp
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}