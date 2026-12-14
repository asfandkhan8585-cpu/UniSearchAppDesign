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
