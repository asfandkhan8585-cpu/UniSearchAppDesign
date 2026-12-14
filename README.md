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
python -m indexer.build_index --input data/arxiv_subset_75k.jsonl --out index_data --glove embeddings/glove.6B.zip
python -m indexer.server --index-dir index_data
```

`--glove` adds word vectors for semantic search. Download
[glove.6B.zip](https://huggingface.co/stanfordnlp/glove/resolve/main/glove.6B.zip) (about 820 MB,
also on the [Stanford GloVe page](https://nlp.stanford.edu/projects/glove/)) into `backend/embeddings/`
first; the folder is ignored by Git. Without `--glove` everything works, and semantic search only
matches other forms of each word. For an index that is already built:
`python -m indexer.embeddings --glove embeddings/glove.6B.zip --index-dir index_data`.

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
5. Semantic search also matches other forms of each word that exist in the lexicon (for example *preference* and *preferences*)
   and, when the index was built with `--glove`, up to 8 words close in meaning to the whole query according to pre-trained
   GloVe vectors (*tumour detection* → *tumor*, *malignant*, *lesion*). Each related word counts as the query word it is most
   similar to, at 0.5 × its similarity, so papers using the exact words still rank first. On the 75,000-paper index,
   *tumour detection* finds 2 papers without semantic search and 138 with it; *car crash* finds 2 and 65.

Uploaded documents are appended to `added_documents.jsonl` in the index folder and indexed in
memory, so they are searchable immediately and still there after a restart.

## Tests

```bash
cd backend && python -m unittest discover -s tests -v    # 46 tests: indexing, barrels, engine, semantic search, API
npx tsc --noEmit && pnpm build                           # type-check and bundle the web app
```

## Team

Muhammad Hamza, Muhammad Rayyan Bilal and Muhammad Asfand Khan, section SE16-B.
