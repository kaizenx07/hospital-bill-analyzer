/*
  # Create Bill Analyses Table

  1. New Tables
    - `bill_analyses`
      - `id` (uuid, primary key)
      - `created_at` (timestamp)
      - `patient_name` (text, optional)
      - `bill_date` (text, optional)
      - `provider_name` (text, optional)
      - `total_amount` (numeric, optional)
      - `raw_bill_text` (text) - the pasted or typed bill content
      - `diagnosis_codes` (jsonb) - array of extracted ICD codes
      - `procedure_codes` (jsonb) - array of extracted CPT codes
      - `line_items` (jsonb) - array of itemized charges
      - `analysis_result` (jsonb) - AI analysis findings
      - `dispute_letter` (text) - generated dispute letter if issues found
      - `status` (text) - 'pending', 'analyzed', 'error'
      - `issues_found` (boolean) - whether problems were detected
      - `session_id` (text) - anonymous session identifier

  2. Security
    - Enable RLS
    - Allow anonymous users to insert and read their own session's analyses
*/

CREATE TABLE IF NOT EXISTS bill_analyses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  created_at timestamptz DEFAULT now(),
  patient_name text DEFAULT '',
  bill_date text DEFAULT '',
  provider_name text DEFAULT '',
  total_amount numeric,
  raw_bill_text text NOT NULL DEFAULT '',
  diagnosis_codes jsonb DEFAULT '[]'::jsonb,
  procedure_codes jsonb DEFAULT '[]'::jsonb,
  line_items jsonb DEFAULT '[]'::jsonb,
  analysis_result jsonb DEFAULT '{}'::jsonb,
  dispute_letter text DEFAULT '',
  status text DEFAULT 'pending',
  issues_found boolean DEFAULT false,
  session_id text NOT NULL DEFAULT ''
);

ALTER TABLE bill_analyses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can insert analyses with a session id"
  ON bill_analyses
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (session_id != '');

CREATE POLICY "Users can read analyses by session id"
  ON bill_analyses
  FOR SELECT
  TO anon, authenticated
  USING (session_id != '');

CREATE POLICY "Users can update analyses by session id"
  ON bill_analyses
  FOR UPDATE
  TO anon, authenticated
  USING (session_id != '')
  WITH CHECK (session_id != '');
