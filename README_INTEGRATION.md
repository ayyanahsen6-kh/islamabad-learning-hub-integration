# Islamabad Learning Hub: Frontend + Backend Integration

This is the Bolt frontend (Vite + React + TypeScript + Tailwind) connected to Sameen's FastAPI backend.
The work was done on a duplicate copy of the original Bolt project. The original demo was not touched.

## What was connected

| Frontend part | Backend endpoint | File |
|---|---|---|
| Chatbot | `POST /chat` | `src/lib/api.ts`, `src/components/ChatView.tsx` |
| Enquiry form | `POST /lead` | `src/lib/api.ts`, `src/lib/leadStore.ts`, `src/components/LeadForm.tsx` |
| Admin dashboard (Leads) | `GET /leads` (header `X-Admin-Key`) | `src/lib/api.ts`, `src/lib/leadStore.ts`, `src/components/AdminView.tsx` |

## Behaviour in backend mode
- Chat sends the question plus the last 10 messages (history) to `/chat`. Questions are limited to 500 characters.
- When the backend returns `show_lead_form: true` (for example, "I want admission"), the enquiry form opens automatically.
- If the backend is down or slow, the chat shows a clear red error. It does not silently fall back to fake local answers.
- The enquiry form shows readable errors (for example, an invalid phone number).
- The admin dashboard shows only the total leads. The status filter, status column and delete button are hidden for v1.
- Message-id bug fixed (messages previously could share the same id).
- If `VITE_ASSISTANT_API_URL` is empty, the app still works in the old prototype mode.

## How to run

### 1. Backend (Sameen's code)
```
cd academy-enquiry-assistant-main
python -m venv venv
venv\Scripts\activate
pip install -r requirements.txt
```
Set these environment variables (never commit them):
- `GROQ_API_KEY` = your own Groq key
- `ADMIN_API_KEY` = any secret text (for example `demo-admin-key` for local demo)

Start it:
```
uvicorn main:app --reload --port 8000
```
Check: open http://localhost:8000/health

### 2. Frontend
```
cd project
npm install
```
Create a file `.env.local` in the `project` folder (copy `.env.example`):
```
VITE_ASSISTANT_API_URL=http://localhost:8000
VITE_ADMIN_API_KEY=demo-admin-key
```
`VITE_ADMIN_API_KEY` must equal the backend's `ADMIN_API_KEY`. Then:
```
npm run dev
```

## Important notes
- **Demo data:** the frontend and academy details are demo data. The backend FAQ file (`faq_islamabad_academy.txt`) originally described a different academy ("Bright Path Academy"). It was replaced with a clearly labelled DEMO FAQ for Islamabad Learning Hub. Real fees, timings and contacts must be confirmed by the academy before launch.
- **Admin key:** a `VITE_` variable is bundled into the frontend, so it is **not secret**. This is fine for a local demo only. Before real deployment, the admin page needs proper login or a server-side proxy.
- **Not included:** hosting and live deployment (handled by Abdulrehman and Sameen). Backend CORS (`ALLOWED_ORIGINS`) should be set to the real frontend URL when deploying.
- **Batch field:** the backend supports `batch`.The form has an optional "Preferred batch / timing" field, which is sent to the backend and shown in the admin table.
- No API keys or `.env` files are included in this delivery.
