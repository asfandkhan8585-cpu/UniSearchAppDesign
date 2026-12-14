# UniSearch

A search engine for arXiv research papers: a React web app on top of a Python
indexing and ranking backend built from scratch (CS-250 Data Structures and Algorithms).

```text
backend/   Python (standard library only): indexer, barrels, ranking engine, HTTP API
src/       React + Vite + Tailwind web app
```

The web app holds no documents of its own. Every search, document, suggestion,
statistic and upload goes through the backend API.

## Run it

Requirements: Python 3.9+, Node.js 22 and pnpm.

```bash
# 1. backend: builds the sample index on first start, then serves http://127.0.0.1:8000
cd backend
python -m indexer.server

# 2. web app (second terminal): http://localhost:5173, /api is proxied to the backend
pnpm install
pnpm dev
```

To search the full 75,000-paper corpus, build it once (see `backend/README.md`) and point
the server at it:

```bash
cd backend
python -m indexer.build_index --input data/arxiv_subset_75k.jsonl --out index_data
python -m indexer.server --index-dir index_data
```

Use `API_URL=http://host:port pnpm dev` if the backend runs elsewhere.

## API

| Method | Path | Purpose |
|---|---|---|
| GET | `/api/search?q=&semantic=1&category=&department=&from=&to=&sort=newest&page=` | One page (10) of ranked results, category counts and subcategories |
| GET | `/api/documents/<id>` | One document |
| POST | `/api/documents` | Add one document or an array: `title`, `content`, `category` required; `date`, `department`, `source` optional |
| GET | `/api/suggest?q=` | Completions for the last word typed |
| GET | `/api/stats` | Document count, vocabulary size, barrels, categories |

Errors are JSON `{"error": "..."}` with status 400 (bad input), 404 or 500.

## How search works

1. The query is tokenized exactly like the documents and each word is looked up in the lexicon.
2. Posting lists are read from the barrels, so only the parts of the index a query needs are loaded.
3. Results must contain every query word; if none does, documents with any of the words are shown and flagged as partial.
4. Ranking is BM25 with field weights (title 3, authors 2, categories 2, abstract 1), a bonus when a word appears in the first ten abstract words, and a small bonus for newer papers.
5. Semantic search also matches other forms of each word that exist in the lexicon (for example *preference* and *preferences*).

Uploaded documents are appended to `added_documents.jsonl` in the index folder and indexed in
memory, so they are searchable immediately and still there after a restart.

## Tests

```bash
cd backend && python -m unittest discover -s tests -v    # 43 tests: indexing, barrels, engine, API
npx tsc --noEmit && pnpm build                           # type-check and bundle the web app
```

## Team

Muhammad Hamza, Muhammad Rayyan Bilal and Muhammad Asfand Khan, section SE16-B.
