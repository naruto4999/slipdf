# Slipdf

## Fast, No-Friction Browser-Based PDF Editor

### Product Requirements Document | v1.0 | March 2026

---

| Field             | Value                                               |
| ----------------- | --------------------------------------------------- |
| Status            | Draft                                               |
| Owner             | Product Team                                        |
| Domain            | slipdf.pay-per.me (→ slipdf.com when ready)         |
| Stack             | Next.js 15 + Django + Django Ninja + Celery         |
| Phase             | Phase 1 — PDF Editor                                |
| Target Launch     | Q3 2026                                             |
| Direct Competitor | Sejda.com                                           |
| Monetization      | Minimal, non-intrusive ads                          |
| Code Standard     | Senior-level, SOLID, fully tested                   |
| Deployment        | Flexible — bare metal laptop → cloud when justified |

---

## 1. Executive Summary

Slipdf is a fast, browser-first PDF editor that does everything Sejda does — but with zero friction, a cleaner experience, and no aggressive paywalls. The core promise: open a PDF, do what you need, download it. No sign-up. No upload wait. No dark patterns.

"Slip" captures the product personality perfectly — quick, smooth, effortless. Files slip through the tool and come out the other side exactly how you wanted them.

Monetization is minimal, tasteful advertising that never compromises the experience. The architecture is client-first by design — the browser handles everything possible, with a Django backend reserved only for operations that genuinely need server power.

The deployment strategy starts lean — a personal laptop running the backend is entirely valid for Phase 0 and Phase 1. Infrastructure scales up only when traffic justifies the cost. The product launches at `slipdf.pay-per.me`. If traction justifies it, `slipdf.com` is the natural next move.

---

## 2. The Sejda Problem (Why Slipdf Exists)

Sejda is the closest existing competitor. It works, but has clear weaknesses that Slipdf will exploit:

| Pain Point       | Sejda Today                       | Slipdf                             |
| ---------------- | --------------------------------- | ---------------------------------- |
| File size limit  | 50 MB free, hard wall             | 100 MB client-side, no paywall     |
| Task limit       | 3 tasks / hour free               | Unlimited for all client-side ops  |
| Sign-up pressure | Constant upsell prompts           | Never required, ever               |
| Speed            | Server round-trips for most ops   | Instant — runs entirely in browser |
| UI               | Heavy, dated, cluttered           | Clean, minimal, distraction-free   |
| Mobile           | Poor, unusable on small screens   | Responsive, first-class mobile     |
| Ads              | None, but aggressive hard paywall | Minimal ads, no paywall            |
| Privacy          | Files uploaded to their servers   | Files never leave your browser     |

> **Positioning:** Sejda with the friction removed, the speed multiplied, and user privacy respected.

---

## 3. Goals & Non-Goals

### Goals

- Every core PDF operation runs instantly in the browser — no upload wait, no server round-trip
- Zero sign-up required for any feature, ever
- Clean UI that gets out of the user's way immediately
- Minimal, tasteful ads as the sole revenue source — UX never compromised for monetization
- Files stay in the user's browser — privacy as a feature and differentiator
- Mobile-first responsive design
- Architecture designed to grow into a multi-tool platform later
- Codebase written to senior engineering standards — SOLID, clean, tested, maintainable
- Deployment-agnostic from day one — runs on a laptop, a VPS, or cloud with zero code changes

### Non-Goals (Phase 1)

- User accounts or authentication
- Temporary file sharing
- Real-time collaboration
- Native mobile apps
- OCR or AI-based document understanding
- File format conversion (Phase 2+)

---

## 4. Monetization Strategy

Slipdf makes money through ads. The rules are strict — ads must never degrade the core experience.

### Ad Rules

- Maximum **1 ad unit visible** at any time
- Ads placed in **sidebars or below the toolbar** — never inside the editor canvas
- **No pop-ups, no interstitials, no redirects**
- No ads shown during active file processing (spinner/loading states)
- Ad slots use **Google AdSense** or **Carbon Ads** (developer-friendly, higher CPM, less spammy)
- If a user is actively editing, ads are **out of the viewport** on smaller screens

### Why This Works

- Sejda's aggressive paywall pushes users away — Slipdf captures them with a free, fast experience
- High-intent users (people editing PDFs) are a valuable audience for AdSense
- Volume over conversion: traffic-first monetization scales better at this stage than subscriptions
- Optional: introduce a one-time "Remove Ads" purchase in Phase 2 if users request it

---

## 5. Engineering Standards

This is non-negotiable. Every line of code is written as if a senior engineer will review it — because the long-term cost of cutting corners on a growing product is always higher than the short-term gain.

### SOLID Principles

All backend and frontend code must follow SOLID principles strictly.

**Single Responsibility Principle**
Every class, function, and module does one thing. A PDF compression service does not also handle file storage. A React component that renders a toolbar does not also manage PDF state.

```python
# WRONG — one class doing too much
class PDFService:
    def compress(self, file): ...
    def upload_to_r2(self, file): ...
    def send_notification(self, user): ...

# CORRECT — each class owns one concern
class PDFCompressionService:
    def compress(self, file: UploadedFile) -> bytes: ...

class StorageService:
    def upload(self, key: str, data: bytes) -> str: ...
```

**Open/Closed Principle**
Code is open for extension, closed for modification. Adding a new PDF operation (e.g. OCR in Phase 2) must not require editing existing services — it extends them.

```python
# Base class closed for modification
class BasePDFOperation(ABC):
    @abstractmethod
    def execute(self, file: bytes) -> bytes: ...

# New ops extend, never modify the base
class CompressPDFOperation(BasePDFOperation):
    def execute(self, file: bytes) -> bytes: ...

class ProtectPDFOperation(BasePDFOperation):
    def execute(self, file: bytes) -> bytes: ...
```

**Liskov Substitution Principle**
Subtypes must be substitutable for their base types without breaking behaviour. All PDF operation implementations must honour the contract of their abstract base.

**Interface Segregation Principle**
No class should be forced to implement methods it doesn't use. Storage backends implement only the interface they need — nothing more.

```python
class StorageBackend(Protocol):
    def upload(self, key: str, data: bytes) -> str: ...
    def download(self, key: str) -> bytes: ...
    def delete(self, key: str) -> None: ...
```

**Dependency Inversion Principle**
High-level modules depend on abstractions, not concretions. Services receive their dependencies injected — they never instantiate them internally. This is also what makes the local-vs-cloud storage swap completely transparent.

```python
# WRONG — hard dependency, untestable, not portable
class CompressPDFOperation:
    def __init__(self):
        self.storage = CloudflareR2Storage()  # breaks on laptop

# CORRECT — depends on abstraction, works anywhere
class CompressPDFOperation:
    def __init__(self, storage: StorageBackend):
        self.storage = storage
```

### Clean Code Rules

- **Functions do one thing** and are named for what they do: `compress_pdf`, not `process`, not `handle`
- **No magic numbers** — every constant is named: `MAX_CLIENT_FILE_SIZE_MB = 100`
- **No comments explaining what code does** — code is self-documenting. Comments explain _why_, not _what_
- **Functions are short** — if a function doesn't fit on one screen, it needs to be broken up
- **No dead code** — no commented-out blocks, no unused imports, no TODO functions that do nothing
- **Fail fast** — validate inputs at the boundary (API layer), never deep inside business logic
- **Explicit over implicit** — type hints everywhere in Python, strict TypeScript on the frontend, no `any`
- **Consistent naming conventions:**
  - Python: `snake_case` for variables/functions, `PascalCase` for classes
  - TypeScript: `camelCase` for variables/functions, `PascalCase` for components/types
  - Constants: `SCREAMING_SNAKE_CASE` in both
- **No God objects** — no single class or component that knows about everything

### Git & PR Standards

- **Branch naming:** `feat/pdf-merge`, `fix/compression-timeout`, `chore/update-deps`
- **Commit messages:** Conventional Commits — `feat:`, `fix:`, `refactor:`, `test:`, `chore:`
- **Every PR must have:** passing tests, no linting errors, a clear description of what changed and why
- **No direct commits to `main`**

---

## 6. Testing Strategy

Testing is not optional and not an afterthought. Tests are written alongside the code — ideally before (TDD where practical).

### Coverage Targets

| Layer                            | Minimum Coverage  | Tool                              |
| -------------------------------- | ----------------- | --------------------------------- |
| Django services (business logic) | 90%               | pytest + pytest-django            |
| Django API endpoints             | 85%               | pytest + Django Ninja test client |
| Celery tasks                     | 80%               | pytest + celery eager mode        |
| Next.js utility functions (lib/) | 90%               | Vitest                            |
| React components                 | 80%               | Vitest + React Testing Library    |
| E2E critical paths               | Key flows covered | Playwright                        |

### Backend Testing Rules

- Use `pytest` — not Django's default test runner
- All tests live in `tests/` mirroring the `apps/` structure exactly
- Use `factory_boy` for model creation — never raw fixtures
- Mock external services (storage, Celery) — never hit real services in unit tests
- Integration tests use a real test database; unit tests mock the DB
- Celery tasks tested with `CELERY_TASK_ALWAYS_EAGER = True`

```python
# Clean, focused unit test
class TestPDFCompressionService:
    def test_compress_reduces_file_size(self, mock_storage):
        service = PDFCompressionService(storage=mock_storage)
        input_bytes = load_fixture("sample_large.pdf")

        result = service.compress(input_bytes)

        assert len(result) < len(input_bytes)

    def test_compress_raises_on_invalid_pdf(self, mock_storage):
        service = PDFCompressionService(storage=mock_storage)

        with pytest.raises(InvalidPDFError):
            service.compress(b"not a pdf")
```

### Frontend Testing Rules

- Use `Vitest` for unit and component tests — fast, native ESM, Vite-compatible
- Use `React Testing Library` — test behaviour, never implementation details
- Use `msw` (Mock Service Worker) to mock API calls in component tests
- Playwright for E2E: cover the critical happy path (upload → edit → download)

```typescript
// Behaviour-focused component test
describe("MergeTool", () => {
  it("shows download button after merge completes", async () => {
    const user = userEvent.setup();
    render(<MergeTool />);

    await user.upload(screen.getByLabelText(/drop files/i), [
      new File(["pdf1"], "a.pdf", { type: "application/pdf" }),
      new File(["pdf2"], "b.pdf", { type: "application/pdf" }),
    ]);
    await user.click(screen.getByRole("button", { name: /merge/i }));

    expect(
      await screen.findByRole("link", { name: /download/i })
    ).toBeInTheDocument();
  });
});
```

### E2E Tests (Playwright) — Minimum Coverage

- Upload a PDF → view pages → download unchanged (smoke test)
- Upload two PDFs → merge → download merged file
- Upload PDF → delete a page → download
- Upload PDF → annotate → download with annotations
- Upload PDF → trigger server compression → poll job → download result

---

## 7. Architecture Overview

The system is layered and designed so tools can be added later without touching the core. Critically, every infrastructure component (storage, database, cache) is accessed through an abstraction — meaning the app runs identically on a laptop or in a cloud datacenter.

| Layer        | Technology                   | Responsibility                                |
| ------------ | ---------------------------- | --------------------------------------------- |
| Frontend     | Next.js 15 (App Router)      | UI, routing, all client-side PDF processing   |
| API Gateway  | Next.js Route Handlers       | Thin proxy, future auth middleware            |
| Backend API  | Django + Django Ninja        | Heavy server-side ops only                    |
| Job Queue    | Celery + Redis               | Async heavy tasks (compress, protect)         |
| Database     | PostgreSQL                   | Minimal — file metadata, future user data     |
| File Storage | Abstracted (local disk / R2) | Swappable — local on laptop, R2 in production |
| Cache        | Redis                        | Job state, rate limiting                      |

### Plugin Architecture for Future Tools

- **Backend:** Django app under `apps/tools/pdf/`, `apps/tools/converter/` etc.
- **Frontend:** Next.js route group under `/app/(tools)/pdf/`, `/app/(tools)/image/` etc.
- **Shared services** (storage, job queue) live outside tool modules
- **Adding a new tool = new Django app + new route group. Zero changes to core.**

---

## 8. Deployment Strategy

### Philosophy: Start Free, Scale When Justified

Infrastructure cost should be zero until traffic proves it's worth paying for. The app is architected so that the deployment environment is an ops decision — not a code decision. Nothing in the application code knows or cares whether it's running on a laptop under a desk or a cloud server in Frankfurt.

### Deployment Tiers

#### Tier 0 — Bare Metal Laptop (Phase 0 & 1)

**Cost: £0/month**

Run everything on a personal laptop or spare machine. Expose it to the internet via a tunnel.

```
Laptop / spare machine
├── Next.js (npm run start, port 3000)
├── Django + Gunicorn (port 8000)
├── Celery worker (same machine)
├── PostgreSQL (local install)
├── Redis (local install)
└── File storage → local disk (MEDIA_ROOT)

Internet access:
└── Cloudflare Tunnel (free) → slipdf.pay-per.me
    No port forwarding, no dynamic DNS needed.
    Cloudflare handles HTTPS automatically.
```

**What you need:**

- A machine that can stay on (or be on when traffic is expected)
- A free [Cloudflare Tunnel](https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/) — `cloudflared` daemon runs on the machine, punches out to Cloudflare, and your domain routes through it
- PostgreSQL and Redis installed locally (`brew install` / `apt install`)

**Honest limitations of Tier 0:**

- If the laptop is off, the site is down
- No redundancy — single point of failure
- Fine for validation, not for serious traffic

#### Tier 1 — Single VPS (When Traffic Warrants It)

**Cost: ~£5–10/month (Hetzner CX22 or similar)**

Move to the cheapest Hetzner, DigitalOcean, or Vultr VPS. Everything still runs on one machine but it's always-on.

```
Single VPS (2 vCPU, 4 GB RAM)
├── Nginx (reverse proxy + SSL termination)
├── Next.js (pm2 managed)
├── Django + Gunicorn (systemd managed)
├── Celery worker (systemd managed)
├── PostgreSQL (local)
├── Redis (local)
└── File storage → local disk OR migrate to R2
```

Deploy with a simple bash script or basic Ansible playbook. No Kubernetes, no Docker Compose overhead at this stage unless you want it.

#### Tier 2 — Containerised VPS / Cloud (When Tier 1 Shows Limits)

**Cost: £15–40/month depending on provider**

Introduce Docker Compose for reproducible deployments. At this point you can also split storage to Cloudflare R2 and potentially offload the frontend to Vercel.

```
VPS with Docker Compose
├── nginx container
├── nextjs container (or → Vercel)
├── django + gunicorn container
├── celery container
├── postgres container (or → managed DB)
├── redis container (or → Upstash free tier)
└── file storage → Cloudflare R2
```

#### Tier 3 — Fully Managed Cloud (If It Actually Takes Off)

**Cost: scales with traffic**

Railway, Render, or AWS/GCP at this point. The Django app deploys as-is. This is not a concern until Tier 2 is genuinely constrained.

---

### Making the Code Deployment-Agnostic

The key to this working is that storage is abstracted from day one. The same code runs everywhere:

```python
# settings/base.py
STORAGE_BACKEND = env("STORAGE_BACKEND", default="local")

# settings/dev.py / laptop
STORAGE_BACKEND = "local"
MEDIA_ROOT = BASE_DIR / "media"

# settings/prod.py / cloud
STORAGE_BACKEND = "r2"
R2_BUCKET = env("R2_BUCKET")
R2_ACCESS_KEY = env("R2_ACCESS_KEY")
```

```python
# apps/storage/backends/local.py
class LocalStorageBackend:
    def upload(self, key: str, data: bytes) -> str:
        path = settings.MEDIA_ROOT / key
        path.parent.mkdir(parents=True, exist_ok=True)
        path.write_bytes(data)
        return str(path)

# apps/storage/backends/r2.py
class R2StorageBackend:
    def upload(self, key: str, data: bytes) -> str:
        self.client.put_object(Bucket=self.bucket, Key=key, Body=data)
        return f"https://{self.bucket}.r2.cloudflarestorage.com/{key}"
```

Services never import a specific backend — they receive it via DI. Swapping from local to R2 is a one-line environment variable change.

### Cloudflare Tunnel Setup (Tier 0)

This is the magic that makes laptop hosting viable without port forwarding or a static IP:

```bash
# Install cloudflared on your machine
brew install cloudflared          # macOS
apt install cloudflared           # Ubuntu

# Authenticate and create a tunnel
cloudflared tunnel login
cloudflared tunnel create slipdf

# Config file: ~/.cloudflared/config.yml
tunnel: <tunnel-id>
credentials-file: ~/.cloudflared/<tunnel-id>.json
ingress:
  - hostname: slipdf.pay-per.me
    service: http://localhost:3000   # Next.js
  - hostname: api.slipdf.pay-per.me
    service: http://localhost:8000   # Django
  - service: http_status:404

# Run as a background service
cloudflared service install
```

Cloudflare handles TLS, DDoS protection, and caching automatically. Your laptop gets a real HTTPS domain with zero infrastructure cost.

---

## 9. Technology Stack

| Area                      | Choice                                        | Rationale                                       |
| ------------------------- | --------------------------------------------- | ----------------------------------------------- |
| Frontend Framework        | Next.js 15                                    | SSR, App Router, co-located API routes          |
| Backend Framework         | Django 5.x                                    | Team knowledge, batteries included              |
| Backend API Layer         | Django Ninja                                  | FastAPI-style DX, same Pydantic/Starlette perf  |
| PDF Rendering (client)    | PDF.js (pdfjs-dist)                           | Mozilla's battle-tested renderer                |
| PDF Manipulation (client) | pdf-lib                                       | In-browser merge, split, annotate, reorder      |
| PDF Manipulation (server) | PyMuPDF (fitz) / pikepdf                      | Compress, encrypt — ops browser can't do well   |
| Annotations               | Fabric.js                                     | Rich drawing/text layer over PDF pages          |
| Async Jobs                | Celery + Redis                                | Non-blocking heavy server processing            |
| Database                  | PostgreSQL                                    | Relational, mature, Django-native               |
| File Storage              | Local disk (Tier 0) → Cloudflare R2 (Tier 2+) | Abstracted — no code change to migrate          |
| Styling                   | Tailwind CSS                                  | Fast, consistent design system                  |
| Ads                       | Google AdSense / Carbon Ads                   | Primary revenue source                          |
| Tunnel (Tier 0)           | Cloudflare Tunnel (free)                      | Expose laptop to internet — no static IP needed |
| Deploy: Frontend          | Local / Vercel (Tier 2+)                      | Start local, move to Vercel when justified      |
| Deploy: Backend           | Local / VPS / Docker (tiered)                 | Hetzner CX22 is ~£4/month when needed           |
| Backend Testing           | pytest + pytest-django                        | Industry standard, fast, composable             |
| Frontend Testing          | Vitest + RTL + Playwright                     | Unit, component, and E2E                        |
| Linting (Python)          | Ruff + Black                                  | Fast, opinionated, zero config debates          |
| Linting (TS)              | ESLint + Prettier                             | Strict TypeScript, consistent formatting        |
| Type Checking             | mypy (Python) + tsc (TS)                      | Strict mode everywhere                          |

---

## 10. Feature Requirements — Phase 1

### Client-Side Operations (Instant, No Upload)

| Feature                        | Library             | Priority |
| ------------------------------ | ------------------- | -------- |
| View & navigate PDF pages      | PDF.js              | P0       |
| Merge multiple PDFs            | pdf-lib             | P0       |
| Split PDF by pages or ranges   | pdf-lib             | P0       |
| Reorder pages (drag & drop)    | pdf-lib             | P0       |
| Delete pages                   | pdf-lib             | P0       |
| Rotate pages                   | pdf-lib             | P0       |
| Annotate: highlight, underline | Fabric.js + pdf-lib | P0       |
| Annotate: freehand draw        | Fabric.js + pdf-lib | P0       |
| Add text boxes                 | Fabric.js + pdf-lib | P0       |
| Export / download edited PDF   | pdf-lib             | P0       |
| Drag-and-drop file upload      | Browser File API    | P0       |

### Server-Side Operations (Celery + Django)

| Feature                    | Library | Priority | Trigger                                       |
| -------------------------- | ------- | -------- | --------------------------------------------- |
| Compress / optimise PDF    | PyMuPDF | P0       | File > 10 MB or user requests max compression |
| Add password protection    | pikepdf | P1       | User requests encryption                      |
| Remove password protection | pikepdf | P1       | User provides password to unlock              |

### UX Requirements

| Requirement         | Detail                                                   |
| ------------------- | -------------------------------------------------------- |
| No sign-up gate     | All features accessible without account                  |
| No task limits      | Unlimited operations for client-side features            |
| File size limit     | 100 MB client-side; 300 MB server-side                   |
| Processing feedback | Progress bar for all operations > 500ms                  |
| Error handling      | Clear, human-readable error messages — no raw exceptions |
| Mobile support      | Full feature parity on tablets; core features on phones  |
| Keyboard shortcuts  | Power-user shortcuts for common operations               |
| Dark mode           | System preference respected from day one                 |

---

## 11. Client-First Processing Strategy

> **Rule:** If the browser can do it reliably in under 5 seconds for files under 100 MB — it stays in the browser. Server is the last resort, not the default.

| Operation                    | Where              | Why                                       |
| ---------------------------- | ------------------ | ----------------------------------------- |
| Render PDF pages             | Client (PDF.js)    | Instant, no privacy concern               |
| Merge PDFs (< 100 MB)        | Client (pdf-lib)   | Fast, no upload needed                    |
| Merge PDFs (> 100 MB)        | Server (PyMuPDF)   | Memory constraints in browser             |
| Split, reorder, delete pages | Client (pdf-lib)   | Trivial in-browser operation              |
| Annotations, drawing, text   | Client (Fabric.js) | Needs live canvas interaction             |
| Compress PDF                 | Server (PyMuPDF)   | Needs image downsampling, linearization   |
| Password encrypt / decrypt   | Server (pikepdf)   | Crypto ops better server-side             |
| Export final PDF             | Client (pdf-lib)   | Direct browser download, no server needed |

---

## 12. API Design (Django Ninja)

| Method | Endpoint                      | Description                                    |
| ------ | ----------------------------- | ---------------------------------------------- |
| POST   | `/api/v1/pdf/compress/`       | Enqueue compression job, returns `job_id`      |
| POST   | `/api/v1/pdf/protect/`        | Add password encryption, returns download URL  |
| POST   | `/api/v1/pdf/unlock/`         | Remove password, returns download URL          |
| GET    | `/api/v1/jobs/{id}/`          | Poll job status: `pending/running/done/failed` |
| GET    | `/api/v1/jobs/{id}/download/` | Stream processed file back to client           |

---

## 13. Project Structure

### Backend (Django)

```
slipdf-backend/
│
├── slipdf/
│   ├── settings/
│   │   ├── base.py                 # Shared settings
│   │   ├── dev.py                  # Local / laptop overrides
│   │   └── prod.py                 # VPS / cloud overrides
│   ├── api.py                      # Root NinjaAPI — registers all routers
│   ├── celery.py
│   ├── urls.py
│   └── wsgi.py
│
├── apps/
│   ├── core/
│   │   ├── exceptions.py           # InvalidPDFError, StorageError, etc.
│   │   ├── models.py               # Abstract base models (TimestampedModel)
│   │   └── types.py                # Shared type aliases
│   │
│   ├── storage/
│   │   ├── backends/
│   │   │   ├── base.py             # StorageBackend Protocol
│   │   │   ├── local.py            # Local disk (Tier 0 / dev / test)
│   │   │   └── r2.py               # Cloudflare R2 (Tier 2+)
│   │   └── service.py              # StorageService — DI-based, used by all tools
│   │
│   ├── jobs/
│   │   ├── models.py               # Job(id, status, result_key, created_at)
│   │   ├── api.py                  # Status + download endpoints
│   │   ├── schemas.py              # Pydantic schemas
│   │   └── services.py             # JobService
│   │
│   └── tools/
│       └── pdf/
│           ├── api.py              # Django Ninja router /api/v1/pdf/
│           ├── schemas.py          # Request/response schemas
│           ├── services/
│           │   ├── base.py         # BasePDFOperation ABC
│           │   ├── compress.py     # CompressPDFOperation
│           │   ├── protect.py      # ProtectPDFOperation
│           │   └── unlock.py       # UnlockPDFOperation
│           └── tasks.py            # Celery tasks — thin wrappers over services
│
├── tests/                          # Mirrors apps/ exactly
│   ├── conftest.py                 # Fixtures, factories, mock setup
│   ├── factories/
│   │   └── job_factory.py
│   ├── storage/
│   │   └── test_storage_service.py
│   ├── jobs/
│   │   ├── test_job_api.py
│   │   └── test_job_service.py
│   └── tools/
│       └── pdf/
│           ├── test_pdf_api.py
│           ├── test_compress.py
│           ├── test_protect.py
│           └── test_unlock.py
│
├── requirements/
│   ├── base.txt
│   ├── dev.txt
│   └── prod.txt
│
├── .env.example
├── pyproject.toml                  # Black, Ruff, mypy, pytest config
└── Makefile                        # make test / make lint / make run
```

### Frontend (Next.js)

```
slipdf-frontend/
│
├── app/
│   ├── (marketing)/
│   │   ├── page.tsx                # Landing page (SSG)
│   │   └── layout.tsx
│   └── (tools)/
│       └── pdf/
│           ├── page.tsx            # File dropzone entry point
│           ├── layout.tsx          # Editor shell (toolbar + ad slot)
│           └── editor/
│               └── page.tsx        # Main editor canvas
│
├── lib/                            # Pure logic — no React, fully testable
│   ├── pdf/
│   │   ├── render.ts               # PDF.js page rendering
│   │   ├── merge.ts                # Merge logic
│   │   ├── split.ts                # Split logic
│   │   ├── reorder.ts              # Page reorder
│   │   ├── annotate.ts             # Fabric.js annotation layer
│   │   ├── validate.ts             # File validation (type, size, corrupt)
│   │   └── types.ts                # Shared TS types
│   ├── api/
│   │   ├── client.ts               # Base fetch client (typed, error-handled)
│   │   ├── pdf.ts                  # PDF endpoint calls
│   │   └── jobs.ts                 # Job polling logic
│   └── constants.ts                # MAX_FILE_SIZE_MB, POLLING_INTERVAL_MS, etc.
│
├── components/
│   ├── editor/
│   │   ├── Toolbar.tsx
│   │   ├── Toolbar.test.tsx        # Co-located tests
│   │   ├── PagePanel.tsx
│   │   ├── PagePanel.test.tsx
│   │   ├── Canvas.tsx
│   │   ├── Canvas.test.tsx
│   │   ├── DropZone.tsx
│   │   └── DropZone.test.tsx
│   ├── ads/
│   │   ├── SidebarAd.tsx
│   │   └── BannerAd.tsx
│   └── ui/
│       ├── Button.tsx
│       ├── Button.test.tsx
│       ├── ProgressBar.tsx
│       ├── Modal.tsx
│       └── Toast.tsx
│
├── hooks/
│   ├── usePdfEditor.ts
│   ├── usePdfEditor.test.ts
│   ├── useJobPoller.ts
│   └── useJobPoller.test.ts
│
├── store/
│   └── editorStore.ts              # Zustand — editor state only
│
├── tests/
│   └── e2e/                        # Playwright
│       ├── upload-and-view.spec.ts
│       ├── merge.spec.ts
│       ├── split.spec.ts
│       ├── annotate.spec.ts
│       └── compress.spec.ts
│
├── public/
│   └── pdf.worker.min.js           # PDF.js worker — must be in public/
│
├── .env.example
├── vitest.config.ts
├── playwright.config.ts
├── tsconfig.json                   # strict: true, no implicit any
└── eslint.config.js
```

---

## 14. Non-Functional Requirements

| Requirement          | Target                                                                       |
| -------------------- | ---------------------------------------------------------------------------- |
| Client-side op speed | < 3s for typical operations on files under 50 MB                             |
| Server job latency   | < 30s for compression                                                        |
| Page load (editor)   | < 1.5s LCP on desktop                                                        |
| File size limit      | 100 MB client-side; 300 MB server-side                                       |
| Privacy              | Files never leave the browser for client-side ops                            |
| Uptime               | Best-effort on Tier 0; 99.5% target from Tier 1 onwards                      |
| Rate limiting        | 20 server-side jobs / hour per IP                                            |
| Security             | HTTPS (Cloudflare handles it); no file content logging; sandboxed processing |
| Ad load impact       | Ads must not add more than 200ms to page load                                |
| Test coverage        | 90% backend services, 85% API, 80% frontend components                       |
| Type safety          | mypy strict on backend; `strict: true` TypeScript on frontend                |
| Zero linting errors  | CI blocks merge on any Ruff / ESLint violation                               |

---

## 15. CI/CD Pipeline

Every push runs the full pipeline. Merging to `main` is blocked if any step fails. This works from day one even on Tier 0 — GitHub Actions is free.

```
Push / PR
    │
    ├── Lint (Ruff + Black check, ESLint + Prettier check)
    ├── Type check (mypy --strict, tsc --noEmit)
    ├── Backend unit tests (pytest, mocked storage)
    ├── Frontend unit + component tests (Vitest)
    ├── Backend integration tests (pytest, real test DB)
    └── E2E tests (Playwright)
          │
          └── merge to main → Deploy
                Tier 0: SSH + git pull + restart services
                Tier 1: Same, or basic Ansible playbook
                Tier 2+: Docker Compose pull + up, or Vercel/Railway
```

---

## 16. Roadmap

| Phase   | Timeline   | Deliverables                                                                                                                                     |
| ------- | ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------ |
| Phase 0 | Month 1    | Monorepo, Django + Ninja scaffold, Next.js 15, local storage backend, Celery + Redis, CI/CD, Cloudflare Tunnel, domain live at slipdf.pay-per.me |
| Phase 1 | Months 2–3 | Full PDF editor: view, merge, split, reorder, delete, rotate, annotate, compress, protect. AdSense integration. Full test coverage.              |
| Phase 2 | Month 4    | SEO, landing page, performance tuning, Carbon Ads evaluation, analytics. Evaluate Tier 1 VPS if traffic warrants.                                |
| Phase 3 | Months 5–6 | File converter + image editor as isolated plugins. Migrate storage to R2 if needed.                                                              |
| Phase 4 | Month 7+   | Evaluate slipdf.com purchase. Optional one-time "Remove Ads" purchase. Tier 2 infra if justified.                                                |

---

## 17. Open Questions

- Carbon Ads vs Google AdSense — Carbon requires traffic thresholds. Start with AdSense, migrate when eligible?
- One-time "Remove Ads" purchase in Phase 1 or Phase 2?
- Self-hosted LibreOffice for Phase 3 conversion vs third-party API (e.g. CloudConvert)?
- WebSocket progress for long jobs vs polling? Polling is simpler; Django Channels adds ops overhead.
- At what traffic level does Tier 0 (laptop) become unsustainable? Rough threshold: sustained > 50 concurrent users.

---

## 18. Risks & Mitigations

| Risk                              | Severity | Mitigation                                                                   |
| --------------------------------- | -------- | ---------------------------------------------------------------------------- |
| Ad blockers reduce revenue        | High     | Carbon Ads bypass; focus SEO volume                                          |
| Large file crashes browser tab    | High     | 100 MB client limit; memory detection; server fallback                       |
| Malicious PDF uploads             | High     | File type validation; sandboxed Celery workers; no content execution         |
| Laptop goes offline (Tier 0)      | Medium   | Acceptable during validation phase; move to Tier 1 before any marketing push |
| Sejda copies improvements quickly | Medium   | Ship fast; privacy and speed as moat                                         |
| R2 costs spike                    | Low      | Server ops only; most traffic is client-side (zero storage cost)             |
| pdf-lib edge cases                | Medium   | Server-side PyMuPDF as automatic fallback                                    |
| Technical debt accumulating       | Medium   | SOLID + tests enforced from day one                                          |

---

_Slipdf PRD | Confidential | v1.0 | March 2026_
