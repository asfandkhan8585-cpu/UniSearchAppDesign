import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  Clock3,
  Database,
  FileText,
  Search,
  SearchX,
  SlidersHorizontal,
  Sparkles,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useParams, useSearchParams } from "react-router";
import { categories, formatDate, rankDocuments, searchLink } from "./search-data";
import type { Category, UniversityDocument } from "./search-data";
import {
  CategoryBadge,
  categoryIcons,
  EmptyState,
  FilterGroup,
  Highlight,
  SearchBar,
  useWorkspace,
} from "./ui";

const homeCategories: Category[] = ["Research", "Courses", "Admissions", "Faculty"];

function HeroDecor() {
  return (
    <svg
      className="hero-decor"
      viewBox="0 0 1440 500"
      preserveAspectRatio="xMidYMid slice"
      fill="none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient
          id="sheetWash"
          x1="0"
          y1="0"
          x2="1"
          y2="1"
          gradientUnits="objectBoundingBox"
        >
          <stop stopColor="#e7effe" stopOpacity=".5" />
          <stop offset="1" stopColor="#f7faff" stopOpacity="0" />
        </linearGradient>
        <pattern id="diagramDots" width="16" height="16" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1" fill="currentColor" opacity=".37" />
        </pattern>
      </defs>
      <g transform="translate(61 78)">
        <rect x="0" y="0" width="235" height="242" fill="url(#diagramDots)" opacity=".63" />
        <path
          d="M6 103h94m-47-47v93M216 190v39m-20-19h41"
          stroke="currentColor"
          opacity=".36"
          strokeDasharray="3 5"
        />
        <g
          transform="translate(39 72)"
          stroke="currentColor"
          strokeLinejoin="round"
          strokeLinecap="round"
        >
          <path d="M19 92 94 55l77 38-75 39Z" opacity=".42" />
          <path d="M19 77 94 40l77 38-75 39Z" fill="url(#sheetWash)" opacity=".67" />
          <path d="M19 62 94 25l77 38-75 39Z" fill="url(#sheetWash)" />
          <path d="m46 63 48-24 48 24-47 24-49-24Zm23 0 25-12 25 12-24 12-26-12Z" opacity=".53" />
          <circle cx="19" cy="62" r="3" fill="var(--hero)" />
          <circle cx="171" cy="63" r="3" fill="var(--hero)" />
          <circle cx="96" cy="102" r="3" fill="var(--hero)" />
        </g>
        <path
          d="M9 189h12m-6-6v12m173-172h12m-6-6v12M234 113h12m-6-6v12"
          stroke="currentColor"
          strokeLinecap="round"
        />
      </g>
      <g transform="translate(1135 84)">
        <rect x="9" y="13" width="235" height="218" fill="url(#diagramDots)" opacity=".62" />
        <g stroke="currentColor" strokeWidth="1">
          <circle cx="133" cy="115" r="70" opacity=".49" strokeDasharray="3 5" />
          <circle cx="133" cy="115" r="45" opacity=".56" />
          <circle cx="133" cy="115" r="26" opacity=".38" />
          <path d="M133 28v174M46 115h174" opacity=".39" />
          <path d="M73 66 133 115l61-41m-61 41 49 53M133 115l-51 48" opacity=".74" />
          <g fill="var(--hero)">
            <circle cx="73" cy="66" r="5" />
            <circle cx="194" cy="74" r="5" />
            <circle cx="182" cy="168" r="5" />
            <circle cx="82" cy="163" r="4" />
            <circle cx="133" cy="115" r="8" />
          </g>
          <circle cx="133" cy="115" r="3" fill="currentColor" stroke="none" />
          <path d="M221 32h12m-6-6v12M26 180h12m-6-6v12m172 31h12m-6-6v12" strokeLinecap="round" />
        </g>
      </g>
    </svg>
  );
}

export function HomePage() {
  const { recent, clearRecent, semantic, setSemantic, remember } = useWorkspace();
  return (
    <main id="main" className="home-page">
      <section className="hero" aria-labelledby="hero-title">
        <HeroDecor />
        <div className="hero-inner">
          <div className="eyebrow hero-eyebrow">
            <span className="status-dot" /> University knowledge index
          </div>
          <h1 id="hero-title">
            Uni<span>Search</span>
          </h1>
          <p className="hero-tagline">
            Search across <strong>45,000+</strong> university documents
          </p>
          <SearchBar semantic={semantic} onSemanticChange={setSemantic} />
          <div className="explore">
            <span>Explore:</span>
            {homeCategories.map((category) => {
              const Icon = categoryIcons[category];
              return (
                <Link
                  key={category}
                  className="category-chip"
                  to={searchLink("", category, semantic)}
                >
                  <Icon size={16} />
                  {category}
                </Link>
              );
            })}
          </div>
        </div>
      </section>
      <section className="recent-section content-width" aria-labelledby="recent-heading">
        <div className="section-heading">
          <div>
            <h2 id="recent-heading">
              <Clock3 size={20} /> Recent searches
            </h2>
            <p>Pick up where you left off.</p>
          </div>
          {recent.length > 0 && (
            <button
              type="button"
              className="button button-ghost clear-history"
              onClick={clearRecent}
            >
              Clear history
            </button>
          )}
        </div>
        {recent.length ? (
          <div className="recent-grid">
            {recent.map((query) => (
              <Link
                className="recent-card"
                key={query}
                to={searchLink(query, "", semantic)}
                onClick={() => remember(query)}
              >
                <span className="recent-icon">
                  <Search size={17} />
                </span>
                <span>{query}</span>
                <ArrowUpRight className="recent-arrow" size={16} />
              </Link>
            ))}
          </div>
        ) : (
          <p className="recent-empty">Your searches will appear here as you explore the index.</p>
        )}
      </section>
    </main>
  );
}

function ResultCard({
  doc,
  query,
  score,
  from,
}: {
  doc: UniversityDocument;
  query: string;
  score: number;
  from: string;
}) {
  return (
    <article className="result-card">
      <div className="result-source">
        <span className="source-icon">
          <FileText size={15} />
        </span>
        <span>{doc.source}</span>
        <ChevronRight size={13} />
        <span className="source-path">{doc.path.replaceAll("/", " / ")}</span>
      </div>
      <h2>
        <Link
          to={`/document/${doc.id}${query ? `?${new URLSearchParams({ q: query })}` : ""}`}
          state={{ from }}
        >
          {doc.title}
          <ArrowUpRight size={16} />
        </Link>
      </h2>
      <p className="result-snippet">
        <Highlight text={doc.content} query={query} />
      </p>
      <div className="result-meta">
        <CategoryBadge category={doc.category} />
        <span className="badge">
          <CalendarDays size={13} />
          {formatDate(doc.date)}
        </span>
        <span className="badge badge-department">{doc.department}</span>
        {query && (
          <span className="relevance" title={`Relevance score: ${score} out of 100`}>
            <span className="relevance-bars" aria-hidden="true">
              {[1, 2, 3, 4].map((n) => (
                <i key={n} className={score >= n * 20 ? "filled" : ""} />
              ))}
            </span>
            {score}% match
          </span>
        )}
      </div>
    </article>
  );
}

function ResultSkeleton() {
  return (
    <div className="results-list" role="status" aria-label="Searching documents">
      {Array.from({ length: 4 }, (_, index) => (
        <div className="result-card skeleton" key={index} aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
          <span />
        </div>
      ))}
    </div>
  );
}

function Pagination({
  current,
  total,
  go,
}: {
  current: number;
  total: number;
  go: (page: number) => void;
}) {
  if (total <= 1) return null;
  const pages = Array.from(
    new Set(
      [1, 2, ...(current <= 3 ? [3] : []), current - 1, current, current + 1, total].filter(
        (value) => value > 0 && value <= total,
      ),
    ),
  ).sort((a, b) => a - b);
  return (
    <nav className="pagination" aria-label="Results pagination">
      <button
        className="button button-secondary"
        disabled={current <= 1}
        onClick={() => go(current - 1)}
      >
        <ChevronLeft size={16} />
        <span>Previous</span>
      </button>
      {pages.map((value, index) => (
        <span className="pagination-item" key={value}>
          {index > 0 && value - pages[index - 1] > 1 && (
            <span className="pagination-gap" aria-hidden="true">
              …
            </span>
          )}
          <button
            className={`page-number ${value === current ? "page-active" : ""}`}
            aria-current={value === current ? "page" : undefined}
            aria-label={`Page ${value}`}
            onClick={() => go(value)}
          >
            {value}
          </button>
        </span>
      ))}
      <button
        className="button button-secondary"
        disabled={current >= total}
        onClick={() => go(current + 1)}
      >
        <span>Next</span>
        <ChevronRight size={16} />
      </button>
    </nav>
  );
}

export function ResultsPage() {
  const { documents, setSemantic } = useWorkspace();
  const [params, setParams] = useSearchParams();
  const location = useLocation();
  const query = params.get("q")?.trim() ?? "";
  const category = params.get("category") ?? "";
  const semantic = params.get("semantic") === "1";
  const department = params.get("department") ?? "";
  const sort = params.get("sort") ?? "";
  const from = params.get("from") ?? "";
  const to = params.get("to") ?? "";
  const requestedPage = Math.max(1, Number.parseInt(params.get("page") ?? "1", 10) || 1);
  const [readyFor, setReadyFor] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const signature = JSON.stringify([query, semantic]);
  const loading = readyFor !== signature;
  const result = useMemo(() => {
    try {
      return rankDocuments(documents, query, semantic);
    } catch {
      return null;
    }
  }, [documents, query, semantic]);
  const departments = useMemo(
    () => [...new Set(documents.map((doc) => doc.department))].sort(),
    [documents],
  );

  useEffect(() => {
    const timer = window.setTimeout(() => setReadyFor(signature), 200);
    return () => window.clearTimeout(timer);
  }, [signature]);

  function update(name: string, value: string) {
    const next = new URLSearchParams(params);
    if (value) next.set(name, value);
    else next.delete(name);
    if (name !== "page") next.delete("page");
    setParams(next, { preventScrollReset: true });
  }

  function changeSemantic(next: boolean) {
    setSemantic(next);
    update("semantic", next ? "1" : "");
  }

  function resetFilters() {
    const next = new URLSearchParams(params);
    for (const name of ["category", "department", "sort", "from", "to", "page"]) next.delete(name);
    setParams(next, { preventScrollReset: true });
  }

  const dateInvalid = Boolean(from && to && from > to);
  const baseResults = (result?.ranked ?? []).filter(
    ({ doc }) =>
      (!department || doc.department === department) &&
      (!from || doc.date >= from) &&
      (!to || (doc.date && doc.date <= to)),
  );
  const hits = baseResults.filter(({ doc }) => !category || doc.category === category);
  if (sort === "newest") hits.sort((a, b) => b.doc.date.localeCompare(a.doc.date));
  if (sort === "score")
    hits.sort((a, b) => b.score - a.score || a.doc.title.localeCompare(b.doc.title));
  const pages = Math.ceil(hits.length / 10);
  const page = Math.min(requestedPage, Math.max(1, pages));
  const filtersActive = Boolean(category || department || from || to || sort);

  return (
    <main id="main" className="results-page">
      <section className="result-search-shell" aria-label="Search options">
        <div className="content-width result-search-inner">
          <SearchBar
            key={query}
            compact
            initial={query}
            category={category}
            semantic={semantic}
            onSemanticChange={changeSemantic}
          />
        </div>
      </section>
      <div className="content-width results-main">
        <div className="results-heading">
          <div className="eyebrow results-eyebrow">
            <Database size={14} /> University Open Index
          </div>
          <h1>{query ? "Search results" : category || "Browse documents"}</h1>
          <p className="stats" role="status">
            {loading ? (
              "Searching the index…"
            ) : !result ? (
              "Search unavailable"
            ) : (
              <>
                About <strong>{hits.length.toLocaleString()}</strong>{" "}
                {hits.length === 1 ? "result" : "results"}{" "}
                <span>({result.elapsed < 0.01 ? "<0.01" : result.elapsed.toFixed(2)} seconds)</span>
                {query && (
                  <>
                    {" "}
                    for <strong className="stats-query">“{query}”</strong>
                  </>
                )}
              </>
            )}
          </p>
        </div>
        {semantic && (
          <div className="semantic-banner">
            <Sparkles size={17} />
            <span>
              {result?.terms.length ? "Also showing results for:" : "Semantic search is on"}
            </span>
            {result?.terms.map((term) => (
              <Link className="badge" key={term} to={searchLink(term, category, true)}>
                {term}
              </Link>
            ))}
          </div>
        )}
        <button
          type="button"
          className="button button-secondary mobile-filter"
          aria-expanded={showFilters}
          aria-controls="search-filters"
          onClick={() => setShowFilters(!showFilters)}
        >
          <SlidersHorizontal size={17} /> {showFilters ? "Hide filters" : "Show filters"}
        </button>
        <div className="result-layout">
          <aside
            id="search-filters"
            className={`filters ${showFilters ? "filters-open" : ""}`}
            aria-label="Filter search results"
          >
            <div className="filters-heading">
              <h2>
                <SlidersHorizontal size={17} /> Filters
              </h2>
              {filtersActive && (
                <button className="button button-ghost" onClick={resetFilters}>
                  Reset
                </button>
              )}
            </div>
            <FilterGroup title="Category">
              {["", ...categories].map((value) => (
                <label className="filter-radio" key={value}>
                  <input
                    type="radio"
                    name="category"
                    checked={category === value}
                    onChange={() => update("category", value)}
                  />
                  <span>{value || "All categories"}</span>
                  <span className="filter-count">
                    {value
                      ? baseResults.filter(({ doc }) => doc.category === value).length
                      : baseResults.length}
                  </span>
                </label>
              ))}
            </FilterGroup>
            <FilterGroup title="Sort by">
              <select
                className="control"
                aria-label="Sort by"
                value={sort}
                onChange={(event) => update("sort", event.target.value)}
              >
                <option value="">Relevance</option>
                <option value="newest">Newest</option>
                <option value="score">Score</option>
              </select>
            </FilterGroup>
            <FilterGroup title="Date range">
              <label className="filter-date">
                From
                <input
                  className="control"
                  aria-invalid={dateInvalid || undefined}
                  type="date"
                  value={from}
                  onChange={(event) => update("from", event.target.value)}
                />
              </label>
              <label className="filter-date">
                To
                <input
                  className="control"
                  aria-invalid={dateInvalid || undefined}
                  type="date"
                  value={to}
                  onChange={(event) => update("to", event.target.value)}
                />
              </label>
              {dateInvalid && (
                <p className="field-error" role="alert">
                  The end date must be on or after the start date.
                </p>
              )}
            </FilterGroup>
            <FilterGroup title="Department">
              <select
                className="control"
                aria-label="Department"
                value={department}
                onChange={(event) => update("department", event.target.value)}
              >
                <option value="">All departments</option>
                {departments.map((value) => (
                  <option key={value}>{value}</option>
                ))}
              </select>
            </FilterGroup>
          </aside>
          <section aria-label="Matching documents">
            {loading ? (
              <ResultSkeleton />
            ) : !result ? (
              <EmptyState
                icon={<CircleAlert size={26} />}
                title="Search couldn’t finish"
                description="Something went wrong while reading the index. Try reloading the page."
              >
                <button className="button button-primary" onClick={() => window.location.reload()}>
                  Try again
                </button>
              </EmptyState>
            ) : !hits.length ? (
              <EmptyState
                icon={<SearchX size={26} />}
                title="No results found"
                description={
                  dateInvalid
                    ? "Adjust the start and end dates and try again."
                    : "Check your spelling, try a more general search, or adjust your filters."
                }
              >
                {!semantic && query && (
                  <button className="button button-primary" onClick={() => changeSemantic(true)}>
                    <Sparkles size={16} /> Try semantic search
                  </button>
                )}
                {filtersActive && (
                  <button className="button button-secondary" onClick={resetFilters}>
                    Reset filters
                  </button>
                )}
                {!filtersActive && (
                  <Link className="button button-secondary" to={searchLink("")}>
                    Browse all documents
                  </Link>
                )}
              </EmptyState>
            ) : (
              <>
                <div className="results-list">
                  {hits.slice((page - 1) * 10, page * 10).map(({ doc, score }) => (
                    <ResultCard
                      key={doc.id}
                      doc={doc}
                      query={query}
                      score={score}
                      from={`${location.pathname}${location.search}`}
                    />
                  ))}
                </div>
                <Pagination
                  current={page}
                  total={pages}
                  go={(value) => {
                    update("page", value === 1 ? "" : String(value));
                    window.scrollTo(0, 0);
                  }}
                />
              </>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}

export function DocumentPage() {
  const { documents } = useWorkspace();
  const { id } = useParams();
  const [params] = useSearchParams();
  const location = useLocation();
  const query = params.get("q") ?? "";
  const doc = documents.find((item) => item.id === id);
  const back =
    typeof location.state?.from === "string" && location.state.from.startsWith("/search")
      ? location.state.from
      : searchLink(query);

  return (
    <main id="main" className="content-width inner-page document-page">
      <Link className="back-link" to={back}>
        <ArrowLeft size={17} /> Back to results
      </Link>
      {doc ? (
        <>
          <div className="page-intro">
            <div className="eyebrow results-eyebrow">
              <FileText size={15} /> Indexed document
            </div>
            <h1>{doc.title}</h1>
            <p>
              {doc.source} <span aria-hidden="true">·</span> {doc.path.replaceAll("/", " / ")}
            </p>
          </div>
          <dl className="document-meta">
            <div>
              <dt>Category</dt>
              <dd>
                <CategoryBadge category={doc.category} />
              </dd>
            </div>
            <div>
              <dt>Published</dt>
              <dd>{formatDate(doc.date)}</dd>
            </div>
            <div>
              <dt>Department</dt>
              <dd>{doc.department}</dd>
            </div>
            <div>
              <dt>Source</dt>
              <dd>{doc.source}</dd>
            </div>
          </dl>
          <article className="document-body">
            <h2>Document text</h2>
            <p>
              <Highlight query={query} text={doc.content} />
            </p>
          </article>
        </>
      ) : (
        <EmptyState
          icon={<FileText size={25} />}
          title="Document not found"
          description="It may have been added in a previous session. Search the current index to find available documents."
        >
          <Link className="button button-primary" to={back}>
            Search documents <ArrowRight size={16} />
          </Link>
        </EmptyState>
      )}
    </main>
  );
}
