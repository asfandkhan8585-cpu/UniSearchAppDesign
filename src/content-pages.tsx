import {
  ArrowRight,
  BookOpen,
  Check,
  ChevronDown,
  CircleAlert,
  CloudUpload,
  Database,
  FileJson,
  FilePlus2,
  Files,
  FileText,
  Info,
  LibraryBig,
  LoaderCircle,
  PencilLine,
  Users,
  X,
} from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import type { FormEvent, KeyboardEvent, ReactNode } from "react";
import { Link } from "react-router";
import {
  categories,
  datasetName,
  sampleDocuments,
  searchLink,
  tokenize,
  validDate,
} from "./search-data";
import type { Category, UniversityDocument } from "./search-data";
import { Toast, useWorkspace } from "./ui";

const tabs = [
  { id: "json", label: "Upload JSON", icon: FileJson },
  { id: "text", label: "Upload Text File", icon: FileText },
  { id: "manual", label: "Manual Entry", icon: PencilLine },
] as const;
type Tab = (typeof tabs)[number]["id"];

const example = {
  title: "Introduction to Data Science",
  content: "This course introduces statistical computing and data visualization.",
  category: "Courses",
  date: "2026-02-03",
  department: "Data Science",
};

const initialFields = {
  title: "",
  content: "",
  category: "",
  date: "",
  department: "",
  source: "",
};
type Fields = typeof initialFields;
type FieldErrors = Partial<Record<keyof Fields | "file" | "submit", string>>;
const fileLimit = 5 * 1024 * 1024;

function Field({
  label,
  error,
  optional,
  children,
}: {
  label: string;
  error?: string;
  optional?: boolean;
  children: (id: string, description: string | undefined) => ReactNode;
}) {
  const id = useId();
  return (
    <div className="form-field">
      <label htmlFor={id}>
        {label}
        {optional && <span>Optional</span>}
      </label>
      {children(id, error ? `${id}-error` : undefined)}
      {error && (
        <p className="field-error" id={`${id}-error`}>
          {error}
        </p>
      )}
    </div>
  );
}

function Dropzone({
  mode,
  file,
  onFile,
  error,
  disabled,
}: {
  mode: "json" | "text";
  file: File | null;
  onFile: (file: File | null) => void;
  error?: string;
  disabled: boolean;
}) {
  const input = useRef<HTMLInputElement>(null);
  const errorId = useId();
  const [dragging, setDragging] = useState(false);
  const ext = mode === "json" ? ".json" : ".txt";
  return (
    <div>
      <input
        ref={input}
        type="file"
        className="sr-only"
        tabIndex={-1}
        accept={ext}
        aria-label={`Select ${ext} file`}
        disabled={disabled}
        onChange={(event) => {
          onFile(event.currentTarget.files?.[0] ?? null);
          event.currentTarget.value = "";
        }}
      />
      {file ? (
        <div className={`picked-file ${error ? "drop-error" : ""}`}>
          <FileText size={22} />
          <div>
            <strong>{file.name}</strong>
            <span>{Math.max(1, Math.ceil(file.size / 1024))} KB</span>
          </div>
          <button
            type="button"
            className="icon-button"
            aria-label="Remove file"
            onClick={() => onFile(null)}
            disabled={disabled}
          >
            <X size={18} />
          </button>
        </div>
      ) : (
        <button
          type="button"
          className={`dropzone ${dragging ? "drop-active" : ""} ${error ? "drop-error" : ""}`}
          disabled={disabled}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? errorId : undefined}
          onClick={() => input.current?.click()}
          onDragOver={(event) => {
            event.preventDefault();
            if (!disabled) setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={(event) => {
            event.preventDefault();
            setDragging(false);
            if (!disabled && event.dataTransfer.files[0]) onFile(event.dataTransfer.files[0]);
          }}
        >
          <span className="drop-icon">
            <CloudUpload size={25} />
          </span>
          <span>
            <strong>Click to upload</strong> or drag and drop
          </span>
          <small>{ext} files up to 5 MB</small>
        </button>
      )}
      {error && (
        <p className="field-error drop-helper" id={errorId} role="alert">
          {error}
        </p>
      )}
    </div>
  );
}

function makeDocument(fields: Fields): UniversityDocument {
  const id = crypto.randomUUID();
  return {
    id,
    title: fields.title.trim(),
    content: fields.content.trim(),
    category: fields.category as Category,
    date: fields.date,
    department: fields.department.trim() || "Unspecified",
    source: fields.source.trim() || "Session upload",
    path: `uploads/${id.slice(0, 8)}`,
  };
}

function readJson(text: string) {
  let parsed: unknown;
  try {
    parsed = JSON.parse(text);
  } catch {
    throw new Error("This file is not valid JSON. Check the example format and try again.");
  }
  const entries: unknown[] = Array.isArray(parsed) ? parsed : [parsed];
  if (!entries.length) throw new Error("The JSON file does not contain any documents.");
  return entries.map((entry, index) => {
    if (!entry || typeof entry !== "object" || Array.isArray(entry))
      throw new Error(`Document ${index + 1} must be a JSON object.`);
    const item = entry as Record<string, unknown>;
    for (const key of ["title", "content", "category"] as const) {
      if (typeof item[key] !== "string" || !item[key].trim())
        throw new Error(`Document ${index + 1} requires a nonempty "${key}" field.`);
    }
    if (!categories.includes(item.category as Category))
      throw new Error(`Document ${index + 1} needs a supported category (for example, “Courses”).`);
    if (item.date !== undefined && (typeof item.date !== "string" || !validDate(item.date)))
      throw new Error(`Document ${index + 1} needs a valid date in YYYY-MM-DD format.`);
    return makeDocument({
      title: item.title as string,
      content: item.content as string,
      category: item.category as string,
      date: (item.date as string | undefined) ?? "",
      department: typeof item.department === "string" ? item.department : "",
      source: typeof item.source === "string" ? item.source : "",
    });
  });
}

export function AddContentPage() {
  const { indexDocuments } = useWorkspace();
  const [tab, setTab] = useState<Tab>("json");
  const [fields, setFields] = useState(initialFields);
  const [files, setFiles] = useState<{ json: File | null; text: File | null }>({
    json: null,
    text: null,
  });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [status, setStatus] = useState<"idle" | "indexing" | "indexed">("idle");
  const [added, setAdded] = useState<UniversityDocument[]>([]);
  const [toast, setToast] = useState(false);
  const timer = useRef<number | undefined>(undefined);
  const mounted = useRef(true);
  const tabId = useId();
  const busy = status === "indexing";

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
      window.clearTimeout(timer.current);
    };
  }, []);

  function changeField(key: keyof Fields, value: string) {
    setFields((previous) => ({ ...previous, [key]: value }));
    setErrors((previous) => ({ ...previous, [key]: undefined, submit: undefined }));
  }

  function chooseTab(value: Tab) {
    if (busy || value === tab) return;
    setTab(value);
    setErrors({});
    setStatus("idle");
  }

  function handleTabKey(event: KeyboardEvent, index: number) {
    if (busy) return;
    const target =
      event.key === "ArrowRight"
        ? (index + 1) % tabs.length
        : event.key === "ArrowLeft"
          ? (index + tabs.length - 1) % tabs.length
          : event.key === "Home"
            ? 0
            : event.key === "End"
              ? tabs.length - 1
              : null;
    if (target === null) return;
    event.preventDefault();
    chooseTab(tabs[target].id);
    document.getElementById(`${tabId}-${tabs[target].id}`)?.focus();
  }

  function fileIssue(file: File, mode: "json" | "text") {
    const extension = mode === "json" ? ".json" : ".txt";
    if (!file.name.toLowerCase().endsWith(extension)) return `Choose a ${extension} file.`;
    if (file.size > fileLimit) return "The file must be 5 MB or smaller.";
    if (!file.size) return "Choose a file that contains text.";
  }

  function chooseFile(file: File | null) {
    if (tab === "manual") return;
    setFiles((previous) => ({ ...previous, [tab]: file }));
    setErrors((previous) => ({
      ...previous,
      file: file ? fileIssue(file, tab) : undefined,
      submit: undefined,
    }));
    setStatus("idle");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setStatus("idle");
    const issues: FieldErrors = {};
    const file = tab === "manual" ? null : files[tab];
    if (tab !== "manual") issues.file = file ? fileIssue(file, tab) : "Select a file to upload.";
    if (tab !== "json") {
      if (!fields.title.trim()) issues.title = "Enter a document title.";
      if (!fields.category) issues.category = "Choose a category.";
    }
    if (tab === "manual") {
      if (!fields.content.trim()) issues.content = "Enter the document text.";
      if (fields.date && !validDate(fields.date)) issues.date = "Enter a valid date.";
    }
    setErrors(issues);
    if (Object.values(issues).some(Boolean)) {
      const form = event.currentTarget;
      window.requestAnimationFrame(() =>
        form
          .querySelector<HTMLElement>(
            "input[aria-invalid=true]:not([type=file]), select[aria-invalid=true], textarea[aria-invalid=true], button[aria-invalid=true]",
          )
          ?.focus(),
      );
      return;
    }
    setStatus("indexing");
    setToast(false);
    try {
      const content = file ? await file.text() : fields.content;
      if (!mounted.current) return;
      if (!content.trim() || content.includes("\0"))
        throw new Error("The file must contain readable text.");
      const next =
        tab === "json"
          ? readJson(content)
          : [makeDocument({ ...fields, content, date: tab === "manual" ? fields.date : "" })];
      timer.current = window.setTimeout(() => {
        indexDocuments(next);
        setAdded(next);
        setStatus("indexed");
        setToast(true);
        setFields(initialFields);
        setFiles({ json: null, text: null });
      }, 800);
    } catch (error) {
      if (!mounted.current) return;
      setErrors(
        tab === "manual"
          ? { submit: "The document could not be indexed. Try again." }
          : { file: error instanceof Error ? error.message : "The file could not be read." },
      );
      setStatus("idle");
    }
  }

  function textField(
    key: "title" | "date" | "department" | "source",
    label: string,
    placeholder = "",
  ) {
    return (
      <Field label={label} error={errors[key]} optional={key !== "title"}>
        {(id, description) => (
          <input
            id={id}
            className="control"
            type={key === "date" ? "date" : "text"}
            value={fields[key]}
            placeholder={placeholder}
            maxLength={key === "title" ? 200 : 120}
            aria-required={key === "title" || undefined}
            aria-invalid={Boolean(errors[key])}
            aria-describedby={description}
            onChange={(event) => changeField(key, event.target.value)}
          />
        )}
      </Field>
    );
  }

  return (
    <main id="main" className="content-width inner-page add-page">
      <div className="page-intro">
        <div className="eyebrow results-eyebrow">
          <FilePlus2 size={15} /> Content management
        </div>
        <h1>Add New Content</h1>
        <p>
          New documents are indexed automatically and appear in this session’s search results within
          a minute.
        </p>
      </div>
      <div className="add-layout">
        <section className="form-panel">
          <div className="tabs" role="tablist" aria-label="Content entry method">
            {tabs.map(({ id, label, icon: Icon }, index) => (
              <button
                type="button"
                key={id}
                id={`${tabId}-${id}`}
                role="tab"
                aria-selected={tab === id}
                aria-controls={`${tabId}-panel`}
                tabIndex={tab === id ? 0 : -1}
                disabled={busy}
                onClick={() => chooseTab(id)}
                onKeyDown={(event) => handleTabKey(event, index)}
              >
                <Icon size={17} />
                {label}
              </button>
            ))}
          </div>
          <form
            id={`${tabId}-panel`}
            role="tabpanel"
            aria-labelledby={`${tabId}-${tab}`}
            className="content-form"
            onSubmit={submit}
            noValidate
          >
            <fieldset disabled={busy}>
              <legend className="sr-only">{tabs.find(({ id }) => id === tab)?.label}</legend>
              {tab !== "manual" && (
                <Dropzone
                  key={tab}
                  mode={tab}
                  file={files[tab]}
                  onFile={chooseFile}
                  error={errors.file}
                  disabled={busy}
                />
              )}
              {tab === "json" ? (
                <details className="format-example">
                  <summary>
                    <FileJson size={16} /> View expected format <ChevronDown size={16} />
                  </summary>
                  <p>
                    Upload one document object or an array of objects. Title, content, and category
                    are required.
                  </p>
                  <pre>
                    <code>{JSON.stringify(example, null, 2)}</code>
                  </pre>
                </details>
              ) : (
                <>
                  {textField("title", "Title", "e.g. Introduction to Data Science")}
                  {tab === "manual" && (
                    <Field label="Content" error={errors.content}>
                      {(id, description) => (
                        <textarea
                          id={id}
                          className="control"
                          rows={7}
                          placeholder="Enter the full document text…"
                          value={fields.content}
                          aria-invalid={Boolean(errors.content)}
                          aria-describedby={description}
                          aria-required
                          onChange={(event) => changeField("content", event.target.value)}
                        />
                      )}
                    </Field>
                  )}
                  <div className={tab === "manual" ? "form-row" : ""}>
                    <Field label="Category" error={errors.category}>
                      {(id, description) => (
                        <select
                          id={id}
                          className="control"
                          value={fields.category}
                          aria-required
                          aria-invalid={Boolean(errors.category)}
                          aria-describedby={description}
                          onChange={(event) => changeField("category", event.target.value)}
                        >
                          <option value="">Select a category</option>
                          {categories.map((category) => (
                            <option key={category}>{category}</option>
                          ))}
                        </select>
                      )}
                    </Field>
                    {tab === "manual" && textField("date", "Date")}
                  </div>
                  {tab === "manual" && (
                    <div className="form-row">
                      {textField("department", "Department", "e.g. Computer Science")}
                      {textField("source", "Source", "e.g. Course catalog")}
                    </div>
                  )}
                </>
              )}
              {errors.submit && (
                <p className="field-error" role="alert">
                  <CircleAlert size={16} />
                  {errors.submit}
                </p>
              )}
              <div className="form-actions">
                <button className="button button-primary" type="submit">
                  {busy ? <LoaderCircle className="spinner" size={17} /> : <FilePlus2 size={17} />}
                  {busy ? "Indexing…" : tab === "manual" ? "Submit document" : "Upload and index"}
                </button>
              </div>
            </fieldset>
          </form>
        </section>
        <aside className="content-aside">
          <section className="aside-card">
            <span className="aside-icon">
              <Info size={20} />
            </span>
            <h2>Adding to the index</h2>
            <p>
              Use a descriptive title and the most specific category so others can find the
              document.
            </p>
            <hr />
            <p>
              This prototype uses a session-only index. Documents you add are not saved when you
              refresh the app.
            </p>
          </section>
          {status !== "idle" && (
            <section
              className={`aside-card index-status ${status === "indexed" ? "index-complete" : ""}`}
              role="status"
            >
              <span className="aside-icon">
                {busy ? <LoaderCircle size={20} className="spinner" /> : <Check size={20} />}
              </span>
              <h2>{busy ? "Indexing…" : "Indexed · Searchable now"}</h2>
              <p>
                {busy
                  ? "Preparing your documents for search."
                  : `${added.length} ${added.length === 1 ? "document was" : "documents were"} added to the current index.`}
              </p>
              {!busy && (
                <Link className="inline-link" to={searchLink(added[0]?.title ?? "")}>
                  Search for it <ArrowRight size={15} />
                </Link>
              )}
            </section>
          )}
        </aside>
      </div>
      {toast && added.length > 0 && (
        <Toast
          title={added.length === 1 ? "Document indexed" : `${added.length} documents indexed`}
          query={added[0].title}
          onClose={() => setToast(false)}
        />
      )}
    </main>
  );
}

export function AboutPage() {
  const { documents } = useWorkspace();
  const lexicon = new Set(documents.flatMap((doc) => tokenize(`${doc.title} ${doc.content}`))).size;
  const metrics = [
    {
      label: "Target dataset size",
      value: "45,000+",
      detail: "University documents at full scale",
      icon: Database,
    },
    {
      label: "Indexed documents",
      value: documents.length.toLocaleString(),
      detail: `${sampleDocuments.length} sample documents plus session uploads`,
      icon: Files,
    },
    {
      label: "Words in the lexicon",
      value: lexicon.toLocaleString(),
      detail: "Unique terms in titles and document text",
      icon: BookOpen,
    },
    {
      label: "Project team",
      value: "Not yet listed",
      detail: "Team member names were not supplied",
      icon: Users,
    },
  ];
  return (
    <main id="main" className="content-width inner-page about-page">
      <div className="page-intro">
        <div className="eyebrow results-eyebrow">
          <LibraryBig size={15} /> System information
        </div>
        <h1>About UniSearch</h1>
        <p>
          A university semester project for exploring academic content and measuring search
          performance.
        </p>
      </div>
      <div className="metric-grid">
        {metrics.map(({ label, value, detail, icon: Icon }) => (
          <article className="metric-card" key={label}>
            <span className="aside-icon">
              <Icon size={20} />
            </span>
            <h2>{label}</h2>
            <strong>{value}</strong>
            <p>{detail}</p>
          </article>
        ))}
      </div>
      <div className="about-notes">
        <section className="aside-card">
          <h2>Dataset &amp; sources</h2>
          <p>
            This demo searches <strong>{datasetName}</strong>, a sample collection of course
            catalogs, research summaries, faculty profiles, admissions guides, scholarships, and
            campus news. The 45,000+ figure describes the intended corpus, not the current demo
            index.
          </p>
        </section>
        <section className="aside-card">
          <h2>How search works</h2>
          <p>
            Keyword search ranks matching titles and document text. The semantic toggle expands
            queries with a small, predefined vocabulary of related terms. Results show the measured
            time for local query matching and ranking.
          </p>
        </section>
      </div>
    </main>
  );
}
