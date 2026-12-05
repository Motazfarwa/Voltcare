# VoltCare – Step-by-step build & run guide

A modern website for selling, diagnosing and repairing hybrid / EV batteries, inspired by the
features of ionifix.com and extended with:

- **AI phone agent** – answers every call, talks with the customer, stores the whole discussion,
  analyses it after the call and **emails a report to the manager** (`MANAGER_EMAIL`).
- **AI web assistant** – the same agent as a chat widget (text + voice) on every page.
- **Online pre-diagnostic** – instant health score, explanation and price estimate.
- **Shop** – HV packs (reconditioned / new), modules, 12 V batteries, charging; cart, checkout, order tracking.
- **Vehicle memory** – choose your car once; shop, diagnostic and product pages adapt to it.
- **Manager back-office** – AI call reports and transcripts, leads, orders, stock.

Stack: **React 18 + Vite + Tailwind** · **FastAPI** · **PostgreSQL** (SQLAlchemy 2) · **Twilio Voice** ·
**Claude or OpenAI** LLM · SMTP (Gmail) for the reports.

---

## 1. Architecture

```
Customer phone ──► Twilio number ──► POST /api/voice/incoming   (FastAPI)
                                    ◄── TwiML <Say> + <Gather speech>
        speaks  ──► Twilio STT  ──► POST /api/voice/respond  ──► LLM (agent) ──► store messages
                                    ◄── TwiML <Say reply> + <Gather>          (loop)
     hangs up   ──► POST /api/voice/status (completed)
                         └─► background task: LLM analysis → call_reports → SMTP email → manager

Website (React) ──► /api/* (catalog, shop, diagnostics, contact, web assistant, admin)
                                         │
                                    PostgreSQL
```

Every utterance is saved in `call_messages` as it happens, so nothing is lost even if a call drops.
After the call, `call_analyzer.py` produces: summary, intent, sentiment, urgency, **lead score 0-100**,
customer name, callback number, vehicle, symptoms, action items — saved in `call_reports` and emailed.

---

## 2. Prerequisites

| Tool | Version |
|---|---|
| Python | 3.11+ |
| Node.js | 20+ |
| PostgreSQL | 14+ (or Docker) |
| Twilio account | a voice-capable phone number |
| Anthropic **or** OpenAI API key | for the agent (or `LLM_PROVIDER=mock` to test offline) |
| Gmail account with 2-step verification | to create an **App Password** for SMTP |
| ngrok (dev only) | to expose your local API to Twilio |

---

## 3. Step-by-step setup (local development)

### Step 1 – Database
```bash
# with Docker
docker run -d --name voltcare-db -e POSTGRES_USER=voltcare -e POSTGRES_PASSWORD=voltcare \
  -e POSTGRES_DB=voltcare -p 5432:5432 postgres:16-alpine
# or with a local PostgreSQL
createuser -P voltcare        # password: voltcare
createdb -O voltcare voltcare
```

### Step 2 – Backend
```bash
cd backend
python -m venv .venv && source .venv/bin/activate     # Windows: .venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env                                   # then edit .env (see Step 3)
python -m app.seed                                     # tables + admin user + catalog
uvicorn app.main:app --reload --port 8000
```
API docs: http://localhost:8000/docs

### Step 3 – Configure `backend/.env`
| Variable | What to put |
|---|---|
| `DATABASE_URL` | `postgresql+psycopg2://voltcare:voltcare@localhost:5432/voltcare` |
| `JWT_SECRET` | a long random string |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | the manager's dashboard login (created by the seed) |
| `LLM_PROVIDER` | `anthropic`, `openai` or `mock` |
| `ANTHROPIC_API_KEY` (or `OPENAI_API_KEY`) | your key |
| `MANAGER_EMAIL` | where every call report is sent (already set to the manager's address) |
| `SMTP_USER` / `SMTP_PASSWORD` | Gmail address + 16-character **App Password** (Google Account → Security → App passwords) |
| `PUBLIC_BASE_URL` | the public HTTPS URL of the backend (ngrok URL in dev) |
| `TWILIO_ACCOUNT_SID` / `TWILIO_AUTH_TOKEN` / `TWILIO_PHONE_NUMBER` | from the Twilio console |
| `HUMAN_TRANSFER_NUMBER` | optional: number the agent transfers to when the caller asks for a human |

If SMTP is not configured, reports are written to `backend/outbox/*.eml` and the dashboard shows why.

### Step 4 – Frontend
```bash
cd frontend
npm install
cp .env.example .env          # set VITE_PHONE_NUMBER to the Twilio number shown on the site
npm run dev                   # http://localhost:5173  (proxies /api to :8000)
```
Manager dashboard: http://localhost:5173/admin

### Step 5 – Test the AI agent without a phone
Open the site → **Assistant IA** button → chat (or use the mic) → close the widget.
The conversation is analysed and the report is emailed to the manager, then visible in
**/admin → Appels IA**. This is the same pipeline as phone calls.

### Step 6 – Connect the real phone line (Twilio)
1. `ngrok http 8000` → copy the `https://….ngrok-free.app` URL into `PUBLIC_BASE_URL`, restart the API.
2. Twilio Console → Phone Numbers → your number → **Voice configuration**:
   - *A call comes in* → Webhook → `https://<PUBLIC_BASE_URL>/api/voice/incoming` (HTTP POST)
   - *Call status changes* → `https://<PUBLIC_BASE_URL>/api/voice/status` (HTTP POST)
3. Call the number. Talk to the agent, hang up. Within seconds the manager receives the report email.
4. Display that number on the site (`VITE_PHONE_NUMBER`), or forward the shop's existing line to it.

Legal note (EU/GDPR): the greeting tells callers the call is recorded. Keep that sentence, define a
retention period, and mention it in your privacy policy.

### Step 7 – Run the tests
```bash
cd backend
createdb -O voltcare voltcare_test
pytest -q          # catalog, diagnostic, orders, Twilio call → report email, web assistant, admin auth
```

### Step 8 – Production (Docker)
```bash
cp backend/.env.example backend/.env   # fill real values, PUBLIC_BASE_URL = https://your-domain
docker compose up -d --build           # db + backend (:8000) + frontend/nginx (:80)
```
Put a TLS proxy (Caddy, Traefik, or your host's HTTPS) in front, then point the Twilio webhooks to
`https://your-domain/api/voice/...`. Keep `TWILIO_VALIDATE_SIGNATURE=true` in production.

---

## 4. File-by-file

### Root
| File | Purpose |
|---|---|
| `docker-compose.yml` | PostgreSQL + FastAPI + Nginx/React in one command |
| `GUIDE.md` | this guide |

### `backend/`
| File | Purpose |
|---|---|
| `requirements.txt` | Python dependencies |
| `.env.example` | every setting, documented |
| `Dockerfile` | production image (seeds then starts uvicorn) |
| `app/config.py` | typed settings loaded from `.env` |
| `app/database.py` | SQLAlchemy engine, session, `get_db` dependency |
| `app/models.py` | tables: users, brands, vehicle_models, symptoms, fault_codes, guides, products, orders, order_items, diagnostic_requests, contact_requests, **call_sessions, call_messages, call_reports** |
| `app/schemas.py` | Pydantic request/response models |
| `app/security.py` | bcrypt hashing, JWT, `require_admin` |
| `app/utils.py` | slugify, order/diagnostic references |
| `app/seed.py` | 15 brands, 46 models, symptoms, fault codes, 14 products, 6 guides, admin user |
| `app/main.py` | FastAPI app, CORS, routers |
| `app/routers/catalog.py` | brands, models, search, symptoms, fault codes, guides, stats |
| `app/routers/shop.py` | products (filters: category, vehicle, search, sort), orders, order tracking |
| `app/routers/diagnostics.py` | online pre-diagnostic + "call me back" |
| `app/routers/contact.py` | contact form |
| `app/routers/auth.py` | admin login / me |
| `app/routers/voice.py` | **Twilio webhooks**: incoming, respond, no-input, status, recording; signature check; human transfer |
| `app/routers/calls.py` | **web assistant** channel (start / message / end) |
| `app/routers/admin.py` | dashboard stats, calls + transcripts, re-analyse & resend, leads, orders, products |
| `app/services/llm.py` | Claude / OpenAI / mock wrapper |
| `app/services/call_agent.py` | **agent brain**: system prompt, greeting, turn handling, transcript storage |
| `app/services/call_analyzer.py` | **post-call analysis** → `call_reports` → email (idempotent) |
| `app/services/email_service.py` | HTML + text report email, SMTP sending |
| `app/services/diagnostic_engine.py` | explainable health-score rules and price ranges |
| `tests/` | end-to-end API tests (incl. full Twilio call → manager email) |

### `frontend/`
| File | Purpose |
|---|---|
| `package.json`, `vite.config.js`, `tailwind.config.js`, `postcss.config.js`, `index.html` | tooling & theme |
| `Dockerfile`, `nginx.conf` | production build served by Nginx, `/api` proxied to FastAPI |
| `src/main.jsx`, `src/App.jsx` | providers & routes |
| `src/index.css` | design system (buttons, inputs, cards, chips) |
| `src/lib/api.js` | every API call in one place |
| `src/lib/format.js` | labels, currency, phone config |
| `src/lib/useFetch.js` | data-loading hook |
| `src/context/` | `CartContext` (persistent cart), `VehicleContext` (my vehicle + selector), `AuthContext` (admin JWT) |
| `src/components/Navbar.jsx`, `Footer.jsx`, `Layout.jsx` | site frame |
| `src/components/VehicleSelectorModal.jsx` | 3-step brand → model → action selector (like the reference, plus search & powertrain filter) |
| `src/components/AIAssistant.jsx` | floating AI chat with mic and spoken replies |
| `src/components/CartDrawer.jsx`, `ProductCard.jsx`, `ui.jsx` | shop UI and shared pieces (logo, gauge, car illustration) |
| `src/pages/Home.jsx` | hero, quick model search, stats, steps, services, why us, products, AI phone, guides, CTA |
| `src/pages/Diagnostic.jsx`, `DiagnosticResult.jsx` | 4-step wizard → score, explanation, estimate, matched products, callback form |
| `src/pages/Shop.jsx`, `ProductDetail.jsx`, `Checkout.jsx`, `OrderTracking.jsx` | e-commerce flow |
| `src/pages/Symptoms.jsx`, `FaultCodes.jsx`, `Models.jsx`, `ModelDetail.jsx`, `Guides.jsx`, `GuideDetail.jsx`, `Services.jsx`, `Contact.jsx` | content pages |
| `src/pages/admin/*` | login, dashboard, AI calls list & detail (report + transcript + recording), leads, orders, products/stock |

---

## 5. Customising for the client
- **Brand**: `APP_NAME` (backend), `Logo` in `src/components/ui.jsx`, colours in `tailwind.config.js`.
- **Agent behaviour / prices / opening hours**: `SYSTEM_PROMPT` in `app/services/call_agent.py`.
- **Report content**: `ANALYSIS_PROMPT` in `call_analyzer.py`, layout in `email_service.py`.
- **Catalog & prices**: `app/seed.py` for the first load, then the admin "Produits & stock" page.
- **Language**: `AGENT_LANGUAGE=en` switches the agent to English.

## 6. Ideas for the next iteration
Online payment (Stripe), appointment calendar with slots, SMS confirmation via Twilio,
Alembic migrations, product photos upload, Arabic/English site translation.
