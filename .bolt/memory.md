# Project memory

## Product intent & audience

- AI-powered enquiry assistant prototype for coaching academies; demo identity "Islamabad Learning Hub" (all academy data is sample until confirmed)
- Two user groups: students (chat + lead form) and academy staff (admin dashboard)
- Built to integrate with a backend by Sameen (FastAPI, Python, RAG, ChromaDB, Groq, Google Sheets); frontend handles UI/business logic only

## Brand personality & voice

- Professional, trustworthy, education-focused; locally relevant (Pakistani context)
- Transparent about prototype status ("Prototype mode" badge, "Needs academy confirmation" labels)

## Visual design & UX direction

- Tailwind styling, Lucide React icons, responsive and polished
- Chat: typing indicator, suggested questions, persisted history, clear-chat, error banners, fallback states
- Admin dashboard: summary cards, search (name/phone/course/question), status + course filters, inline status update, delete with confirmation, offline/error/loading states, distinct empty vs no-match states
- Lead form: Pakistani placeholders, offline fallback queue; loading/error states designed across all views

## Decisions, constraints & rationale

- Single config file (`src/config/academy.ts`) holds academy details, courses, fees, timings, FAQs — rebranding needs no other code changes
- API layer (`src/lib/api.ts`): currently disabled placeholder (`USE_REMOTE_ASSISTANT = false`), points at `POST {base}/ask` with `{ question }`, expects `{ answer, source }`, 15s timeout, falls back to local assistant on failure — endpoint path mismatched with backend's `POST /chat`
- Leads currently stored in Supabase (`leadStore.ts`) with localStorage mirror + retry queue; no `/lead` or `GET /leads` code path exists yet
- Local assistant: keyword matching over FAQ/course data; reply shape `{ answer, source, suggestedLead? }`
- Lead statuses: New / Contacted / Enrolled; PKR formatting ("Rs 18,000"), +92 phones
- Chat renders plain text only — no structured answers, streaming, or conversation history in payload (follow-ups will fail on real backend)
- Target endpoints: `POST /chat`, `POST /lead`, `GET /leads`, `GET /health` — all contracts unconfirmed; `/health` should replace hardcoded prototype flag
- Preserve existing working features; no new UI packages; `@/` path alias; project type-checks and builds cleanly
- No test files exist today; add Vitest + RTL when integration begins
- Integration touches only `api.ts`, `leadStore.ts`, `academy.ts` (+ `ChatView` if session/history needed); UI shouldn't need structural change

## Open questions & assumptions

- Backend contract undocumented: exact JSON in/out for all four endpoints, error shape, casing, whether `/chat` needs session id/history, whether leads support update/delete (dashboard requires both), course identifiers (form sends display names, not config `id` slugs)
- CORS origin of frontend must be allowed by backend; base URL via `VITE_ASSISTANT_API_URL` env (no `.env` file; env-injected credentials is the established pattern)
- No admin authentication exists; Supabase leads table is publicly readable/writable — blocker before real student phone numbers are collected
- Authoritative FAQ source undecided: frontend config vs ChromaDB RAG corpus (drift risk)
- Known minor bugs: shared message id counter (collision risk), bulk retry queue can loop forever on one bad lead, no dashboard pagination (fetch caps at 200), no chat streaming
- Security verified: no secrets in code, env-only credentials, low XSS risk (text nodes only)
- Browser-level manual testing of lead submission → Leads view still recommended