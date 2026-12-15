/*
# Create leads table (single-tenant, no auth)

1. New Tables
- `leads` — enquiries submitted by students through the chat widget's lead form
  - `id` (uuid, primary key, auto-generated)
  - `name` (text, not null) — student's full name
  - `phone` (text, not null) — contact phone number
  - `course_interest` (text, not null) — course the student is interested in
  - `question` (text, nullable) — optional question the student asked before submitting
  - `status` (text, not null, default 'new') — lead status for the admin view (new / contacted / enrolled)
  - `created_at` (timestamptz, default now())

2. Security
- Enable RLS on `leads`.
- Grant SELECT and INSERT to `anon` + `authenticated` (no sign-in screen exists in this app).
- Policies: anyone can insert a lead (the enquiry form is public); anyone can read leads (the admin leads view is part of this prototype and there is no auth yet).
*/

CREATE TABLE IF NOT EXISTS leads (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  phone text NOT NULL,
  course_interest text NOT NULL,
  question text,
  status text NOT NULL DEFAULT 'new',
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE leads ENABLE ROW LEVEL SECURITY;

GRANT SELECT, INSERT, UPDATE ON leads TO anon, authenticated;

DROP POLICY IF EXISTS "Anyone can view leads" ON leads;
CREATE POLICY "Anyone can view leads" ON leads
FOR SELECT TO anon, authenticated USING (true);

DROP POLICY IF EXISTS "Anyone can submit a lead" ON leads;
CREATE POLICY "Anyone can submit a lead" ON leads
FOR INSERT TO anon, authenticated WITH CHECK (true);

DROP POLICY IF EXISTS "Anyone can update lead status" ON leads;
CREATE POLICY "Anyone can update lead status" ON leads
FOR UPDATE TO anon, authenticated USING (true) WITH CHECK (true);
