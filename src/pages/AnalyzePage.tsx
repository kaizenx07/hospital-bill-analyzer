import { useState } from 'react';
import { FileText, ArrowRight, Loader2, Info, ChevronDown, ChevronUp } from 'lucide-react';
import { supabase, getSessionId } from '../lib/supabase';
import type { AnalysisResponse } from '../types';

interface AnalyzePageProps {
  onResults: (data: AnalysisResponse) => void;
}

const SAMPLE_BILL = `Patient: John Smith
Date of Service: 03/15/2024
Provider: General Hospital

Diagnosis Codes:
J00 - Common Cold
99285 - Emergency Department Visit, Level 5

Procedure Codes / Charges:
99285    Emergency Visit High Complexity    $1,850.00
71046    Chest X-Ray 2 Views               $420.00
85025    Complete Blood Count              $180.00
85025    Complete Blood Count              $180.00
80053    Comprehensive Metabolic Panel     $210.00
93000    Electrocardiogram                 $195.00
X9ZZ1    Unknown Procedure                 $450.00

Total: $3,485.00`;

export default function AnalyzePage({ onResults }: AnalyzePageProps) {
  const [billText, setBillText] = useState('');
  const [patientName, setPatientName] = useState('');
  const [providerName, setProviderName] = useState('');
  const [billDate, setBillDate] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showTips, setShowTips] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!billText.trim()) {
      setError('Please enter your bill text before analyzing.');
      return;
    }
    setError('');
    setLoading(true);

    try {
      const sessionId = getSessionId();

      // Insert a pending record first
      const { data: record } = await supabase
        .from('bill_analyses')
        .insert({
          raw_bill_text: billText,
          patient_name: patientName,
          provider_name: providerName,
          bill_date: billDate,
          status: 'pending',
          session_id: sessionId,
        })
        .select('id')
        .single();

      const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string;
      const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string;

      const response = await fetch(`${supabaseUrl}/functions/v1/analyze-bill`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${supabaseAnonKey}`,
          'Apikey': supabaseAnonKey,
        },
        body: JSON.stringify({
          analysisId: record?.id,
          billText,
          patientName,
          providerName,
          billDate,
          sessionId,
        }),
      });

      const data: AnalysisResponse = await response.json();

      if (!response.ok || data.error) {
        throw new Error(data.error || 'Analysis failed. Please try again.');
      }

      onResults(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Something went wrong. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
        {/* Page header */}
        <div className="mb-10 animate-fade-in-up">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-10 h-10 bg-blue-600 rounded-xl flex items-center justify-center">
              <FileText size={18} className="text-white" />
            </div>
            <h1 className="text-2xl font-bold text-slate-900">Analyze Your Bill</h1>
          </div>
          <p className="text-slate-500 ml-[52px]">
            Paste your itemized hospital bill below. Include any diagnosis codes, procedure codes, and charge amounts you see.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-6">
          {/* Optional metadata */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm animate-fade-in-up-delay-1">
            <h2 className="font-semibold text-slate-800 mb-4 text-sm uppercase tracking-wide">
              Optional details (helps generate a dispute letter)
            </h2>
            <div className="grid sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">Patient Name</label>
                <input
                  type="text"
                  value={patientName}
                  onChange={e => setPatientName(e.target.value)}
                  placeholder="Your full name"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">Provider / Hospital</label>
                <input
                  type="text"
                  value={providerName}
                  onChange={e => setProviderName(e.target.value)}
                  placeholder="Hospital or clinic name"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-600 mb-1.5">Date of Service</label>
                <input
                  type="text"
                  value={billDate}
                  onChange={e => setBillDate(e.target.value)}
                  placeholder="MM/DD/YYYY"
                  className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition"
                />
              </div>
            </div>
          </div>

          {/* Bill text area */}
          <div className="bg-white rounded-2xl border border-slate-200 p-6 shadow-sm animate-fade-in-up-delay-2">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold text-slate-800 text-sm uppercase tracking-wide">
                Bill Text *
              </h2>
              <button
                type="button"
                onClick={() => setBillText(SAMPLE_BILL)}
                className="text-xs text-blue-600 hover:text-blue-700 font-medium transition-colors"
              >
                Load sample bill
              </button>
            </div>
            <textarea
              value={billText}
              onChange={e => setBillText(e.target.value)}
              rows={16}
              placeholder="Paste your full hospital bill here. Include all diagnosis codes (like J18.9 or E11), procedure codes (5-digit numbers like 99213), and any charge line items with amounts..."
              className="w-full px-4 py-3.5 rounded-xl border border-slate-300 text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition font-mono leading-relaxed resize-none"
            />
            <p className="text-xs text-slate-400 mt-2 flex items-center gap-1">
              <Info size={12} />
              Your bill text is never stored permanently and is only used for analysis.
            </p>
          </div>

          {/* Tips collapsible */}
          <div className="bg-blue-50 rounded-2xl border border-blue-100 overflow-hidden animate-fade-in-up-delay-3">
            <button
              type="button"
              onClick={() => setShowTips(!showTips)}
              className="w-full flex items-center justify-between px-6 py-4 text-left"
            >
              <span className="font-medium text-blue-800 text-sm">Where to find codes on your bill</span>
              {showTips ? <ChevronUp size={16} className="text-blue-600" /> : <ChevronDown size={16} className="text-blue-600" />}
            </button>
            {showTips && (
              <div className="px-6 pb-5 animate-fade-in">
                <ul className="space-y-2 text-sm text-blue-900">
                  <li className="flex items-start gap-2">
                    <span className="font-bold text-blue-600 shrink-0">ICD-10:</span>
                    Diagnosis codes look like <code className="bg-blue-100 px-1.5 py-0.5 rounded text-xs font-mono">J18.9</code> or <code className="bg-blue-100 px-1.5 py-0.5 rounded text-xs font-mono">E11</code> — a letter followed by numbers, sometimes with a decimal.
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="font-bold text-blue-600 shrink-0">CPT:</span>
                    Procedure codes are 5-digit numbers like <code className="bg-blue-100 px-1.5 py-0.5 rounded text-xs font-mono">99213</code> or <code className="bg-blue-100 px-1.5 py-0.5 rounded text-xs font-mono">71046</code>. Look in the "procedure" or "service" column.
                  </li>
                  <li className="flex items-start gap-2">
                    <span className="font-bold text-blue-600 shrink-0">Tip:</span>
                    Request an itemized bill from your hospital — not just the summary. Federal law requires providers to give you one.
                  </li>
                </ul>
              </div>
            )}
          </div>

          {/* Error */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-xl px-4 py-3 text-sm text-red-700 animate-fade-in">
              {error}
            </div>
          )}

          {/* Submit */}
          <button
            type="submit"
            disabled={loading}
            className="w-full group flex items-center justify-center gap-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 text-white font-semibold py-4 rounded-xl text-base transition-all duration-200 shadow-md hover:shadow-lg hover:-translate-y-0.5 disabled:translate-y-0 disabled:cursor-not-allowed"
          >
            {loading ? (
              <>
                <Loader2 size={20} className="animate-spin" />
                Analyzing your bill...
              </>
            ) : (
              <>
                Analyze My Bill
                <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
              </>
            )}
          </button>
        </form>
      </div>
    </div>
  );
}
