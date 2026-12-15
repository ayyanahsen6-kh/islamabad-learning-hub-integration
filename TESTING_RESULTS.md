# Testing Results

Tested locally on Windows: backend `uvicorn` on port 8000, frontend `npm run dev`.

## Backend (direct, via /docs)
| Test | Result |
|---|---|
| `GET /health` | Pass |
| `POST /chat` fee question | Pass (answer from FAQ) |
| `POST /chat` "I want admission" | Pass (`show_lead_form: true`) |
| `POST /chat` unrelated question (football) | Pass ("I don't have information") |
| `POST /lead` valid data | Pass (`ok: true`, row saved in `leads.csv`) |
| `POST /lead` invalid phone | Pass (422 error) |

## Frontend + backend together
| Test | Result |
|---|---|
| Chat shows "Connected to academy assistant" | Pass |
| Chat question gets backend answer (`POST /chat 200 OK` in backend terminal) | Pass |
| "mujhe admission lena hai" opens the enquiry form automatically | Pass |
| Enquiry form submit saves a row in `leads.csv` | Pass |
| Form does not reopen after it was submitted | Pass |
| Admin dashboard lists the saved leads | Pass (3 leads shown) |
| Admin shows only "Total leads"; status and delete hidden | Pass |
| Backend stopped: chat shows a clear red error | Pass |

## Code checks
`npm run typecheck`, `npm run lint` and `npm run build` pass.

## Known limits
- Real hosting/deployment was not tested (out of scope).
- Admin key is visible in the frontend bundle (demo only).
- Answers depend on the FAQ file; it is demo data until the academy confirms real details.
