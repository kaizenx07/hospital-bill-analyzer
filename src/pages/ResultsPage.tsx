import { useState } from 'react';
import {
  CheckCircle, AlertTriangle, XCircle, FileText, Copy,
  Download, ChevronDown, ChevronUp, ArrowLeft, ShieldCheck, ShieldAlert
} from 'lucide-react';
import type { AnalysisResponse, BillIssue, ValidCode } from '../types';

interface ResultsPageProps {
  data: AnalysisResponse;
  onAnalyzeAnother: () => void;
}

function SeverityBadge({ severity }: { severity: BillIssue['severity'] }) {
  if (severity === 'high') return (
    <span className="inline-flex items-center gap-1 bg-red-100 text-red-700 text-xs font-semibold px-2.5 py-1 rounded-full">
      <XCircle size={11} /> High
    </span>
  );
  if (severity === 'medium') return (
    <span className="inline-flex items-center gap-1 bg-amber-100 text-amber-700 text-xs font-semibold px-2.5 py-1 rounded-full">
      <AlertTriangle size={11} /> Medium
    </span>
  );
  return (
    <span className="inline-flex items-center gap-1 bg-slate-100 text-slate-600 text-xs font-semibold px-2.5 py-1 rounded-full">
      <AlertTriangle size={11} /> Low
    </span>
  );
}

function IssueCard({ issue }: { issue: BillIssue }) {
  const [expanded, setExpanded] = useState(false);
  const borderColor = issue.severity === 'high' ? 'border-red-200' : issue.severity === 'medium' ? 'border-amber-200' : 'border-slate-200';
  const bgColor = issue.severity === 'high' ? 'bg-red-50' : issue.severity === 'medium' ? 'bg-amber-50' : 'bg-slate-50';

  return (
    <div className={`rounded-xl border ${borderColor} overflow-hidden`}>
      <button
        onClick={() => setExpanded(!expanded)}
        className={`w-full flex items-start justify-between gap-4 p-5 text-left ${bgColor} hover:brightness-95 transition-all`}
      >
        <div className="flex items-start gap-3">
          <div className="mt-0.5">
            <SeverityBadge severity={issue.severity} />
          </div>
          <div>
            <h4 className="font-semibold text-slate-900 text-sm">{issue.title}</h4>
            {issue.codes && issue.codes.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mt-1.5">
                {issue.codes.map(c => (
                  <code key={c} className="text-xs bg-white/70 border border-slate-200 px-2 py-0.5 rounded font-mono">{c}</code>
                ))}
              </div>
            )}
          </div>
        </div>
        {expanded ? <ChevronUp size={16} className="text-slate-400 shrink-0 mt-0.5" /> : <ChevronDown size={16} className="text-slate-400 shrink-0 mt-0.5" />}
      </button>
      {expanded && (
        <div className="px-5 pb-5 pt-1 bg-white border-t border-slate-100 animate-fade-in">
          <p className="text-sm text-slate-600 leading-relaxed mb-4">{issue.description}</p>
          <div className="bg-blue-50 border border-blue-100 rounded-lg px-4 py-3">
            <p className="text-xs font-semibold text-blue-700 uppercase tracking-wide mb-1">Recommended action</p>
            <p className="text-sm text-blue-900">{issue.recommendation}</p>
          </div>
        </div>
      )}
    </div>
  );
}

function CodeRow({ code }: { code: ValidCode }) {
  return (
    <div className={`flex items-start gap-3 px-4 py-3 rounded-lg ${code.valid ? 'bg-slate-50' : 'bg-red-50'}`}>
      {code.valid
        ? <CheckCircle size={15} className="text-green-500 shrink-0 mt-0.5" />
        : <XCircle size={15} className="text-red-500 shrink-0 mt-0.5" />
      }
      <div className="min-w-0 flex-1">
        <div className="flex items-center gap-2 flex-wrap">
          <code className={`text-xs px-2 py-0.5 rounded font-mono font-semibold ${code.valid ? 'bg-slate-200 text-slate-700' : 'bg-red-100 text-red-700'}`}>
            {code.code}
          </code>
          <span className={`text-xs font-medium px-1.5 py-0.5 rounded ${code.type === 'ICD10' ? 'bg-blue-100 text-blue-700' : 'bg-emerald-100 text-emerald-700'}`}>
            {code.type}
          </span>
        </div>
        <p className="text-xs text-slate-500 mt-1">{code.description}</p>
      </div>
    </div>
  );
}

export default function ResultsPage({ data, onAnalyzeAnother }: ResultsPageProps) {
  const [copied, setCopied] = useState(false);
  const [showAllCodes, setShowAllCodes] = useState(false);

  const { analysisResult, disputeLetter, issuesFound, icd10Codes, cptCodes, lineItems } = data;
  const highIssues = analysisResult.issues.filter(i => i.severity === 'high').length;
  const medIssues = analysisResult.issues.filter(i => i.severity === 'medium').length;

  async function copyLetter() {
    await navigator.clipboard.writeText(disputeLetter);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  function downloadLetter() {
    const blob = new Blob([disputeLetter], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'hospital-bill-dispute-letter.txt';
    a.click();
    URL.revokeObjectURL(url);
  }

  const visibleCodes = showAllCodes ? analysisResult.validCodes : analysisResult.validCodes.slice(0, 8);

  return (
    <div className="min-h-screen bg-slate-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
        {/* Back */}
        <button
          onClick={onAnalyzeAnother}
          className="flex items-center gap-2 text-sm text-slate-500 hover:text-slate-900 transition-colors mb-8 group"
        >
          <ArrowLeft size={16} className="group-hover:-translate-x-1 transition-transform" />
          Analyze another bill
        </button>

        {/* Result banner */}
        <div className={`rounded-2xl p-7 mb-8 animate-fade-in-up ${issuesFound
          ? 'bg-gradient-to-br from-red-600 to-rose-700'
          : 'bg-gradient-to-br from-emerald-600 to-green-700'
        }`}>
          <div className="flex items-start gap-5">
            <div className="w-14 h-14 bg-white/20 rounded-2xl flex items-center justify-center shrink-0">
              {issuesFound
                ? <ShieldAlert size={28} className="text-white" />
                : <ShieldCheck size={28} className="text-white" />
              }
            </div>
            <div>
              <h1 className="text-2xl font-bold text-white mb-2">
                {issuesFound ? 'Issues Found in Your Bill' : 'No Major Issues Detected'}
              </h1>
              <p className="text-white/85 leading-relaxed max-w-2xl">
                {analysisResult.summary}
              </p>

              {issuesFound && (
                <div className="flex flex-wrap gap-3 mt-5">
                  {highIssues > 0 && (
                    <span className="bg-white/20 text-white text-sm font-semibold px-4 py-1.5 rounded-full">
                      {highIssues} high severity
                    </span>
                  )}
                  {medIssues > 0 && (
                    <span className="bg-white/20 text-white text-sm font-semibold px-4 py-1.5 rounded-full">
                      {medIssues} medium severity
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Stats row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8 animate-fade-in-up-delay-1">
          {[
            { label: 'Total codes found', value: analysisResult.totalCodesFound, sub: 'ICD-10 + CPT' },
            { label: 'ICD-10 codes', value: icd10Codes.length, sub: 'Diagnosis codes' },
            { label: 'CPT codes', value: cptCodes.length, sub: 'Procedure codes' },
            { label: 'Issues flagged', value: analysisResult.issues.length, sub: 'Potential problems' },
          ].map(stat => (
            <div key={stat.label} className="bg-white rounded-xl border border-slate-200 px-5 py-4 shadow-sm">
              <div className="text-2xl font-bold text-slate-900">{stat.value}</div>
              <div className="text-xs font-semibold text-slate-600 mt-0.5">{stat.label}</div>
              <div className="text-xs text-slate-400">{stat.sub}</div>
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            {/* Issues */}
            {analysisResult.issues.length > 0 && (
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden animate-fade-in-up-delay-2">
                <div className="px-6 py-5 border-b border-slate-100">
                  <h2 className="font-semibold text-slate-900">Billing Issues</h2>
                  <p className="text-sm text-slate-500 mt-0.5">Click each issue to see details and recommended actions</p>
                </div>
                <div className="p-5 space-y-3">
                  {analysisResult.issues.map((issue, i) => (
                    <IssueCard key={i} issue={issue} />
                  ))}
                </div>
              </div>
            )}

            {/* Line items */}
            {lineItems.length > 0 && (
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden animate-fade-in-up-delay-3">
                <div className="px-6 py-5 border-b border-slate-100">
                  <h2 className="font-semibold text-slate-900">Detected Line Items</h2>
                  <p className="text-sm text-slate-500 mt-0.5">Charges we extracted from your bill</p>
                </div>
                <div className="divide-y divide-slate-100">
                  {lineItems.map((item, i) => (
                    <div key={i} className="flex items-center justify-between px-6 py-3.5">
                      <div className="flex items-center gap-3 min-w-0">
                        {item.code && (
                          <code className="text-xs bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-mono shrink-0">{item.code}</code>
                        )}
                        <span className="text-sm text-slate-700 truncate">{item.description}</span>
                      </div>
                      <span className="text-sm font-semibold text-slate-900 shrink-0 ml-4">
                        ${item.amount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Right column */}
          <div className="space-y-6">
            {/* Code validation */}
            {analysisResult.validCodes.length > 0 && (
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-100">
                  <h2 className="font-semibold text-slate-900 text-sm">Code Validation</h2>
                </div>
                <div className="p-4 space-y-2">
                  {visibleCodes.map((code, i) => (
                    <CodeRow key={i} code={code} />
                  ))}
                  {analysisResult.validCodes.length > 8 && (
                    <button
                      onClick={() => setShowAllCodes(!showAllCodes)}
                      className="w-full text-xs text-blue-600 hover:text-blue-700 font-medium py-2 transition-colors"
                    >
                      {showAllCodes ? 'Show less' : `Show ${analysisResult.validCodes.length - 8} more codes`}
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Dispute letter */}
            {disputeLetter && (
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="px-5 py-4 border-b border-slate-100">
                  <h2 className="font-semibold text-slate-900 text-sm flex items-center gap-2">
                    <FileText size={15} className="text-blue-600" />
                    Dispute Letter
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">Ready to send to your provider</p>
                </div>
                <div className="p-5 space-y-3">
                  <div className="bg-slate-50 rounded-lg px-4 py-3 max-h-48 overflow-y-auto">
                    <pre className="text-xs text-slate-600 whitespace-pre-wrap font-mono leading-relaxed">{disputeLetter.slice(0, 400)}...</pre>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      onClick={copyLetter}
                      className="flex items-center justify-center gap-1.5 text-xs font-medium bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-2.5 rounded-lg transition-colors"
                    >
                      <Copy size={13} />
                      {copied ? 'Copied!' : 'Copy'}
                    </button>
                    <button
                      onClick={downloadLetter}
                      className="flex items-center justify-center gap-1.5 text-xs font-medium bg-blue-600 hover:bg-blue-700 text-white px-3 py-2.5 rounded-lg transition-colors"
                    >
                      <Download size={13} />
                      Download
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Next steps */}
            <div className="bg-slate-900 rounded-2xl p-5 text-white">
              <h3 className="font-semibold text-sm mb-3">Next Steps</h3>
              <ol className="space-y-2.5">
                {[
                  'Request a full itemized bill from the provider',
                  'Compare charges against your insurance EOB',
                  issuesFound ? 'Send the dispute letter to billing department' : 'Keep the bill for your records',
                  'Contact your state insurance commissioner if unresolved',
                ].map((step, i) => (
                  <li key={i} className="flex items-start gap-2.5">
                    <span className="w-5 h-5 bg-blue-600 rounded-full text-xs flex items-center justify-center shrink-0 mt-0.5 font-bold">
                      {i + 1}
                    </span>
                    <span className="text-sm text-slate-300">{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </div>

        {/* Full dispute letter */}
        {disputeLetter && (
          <div className="mt-8 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden animate-fade-in">
            <div className="px-6 py-5 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h2 className="font-semibold text-slate-900">Full Dispute Letter</h2>
                <p className="text-sm text-slate-500 mt-0.5">Customize with your details and send to the billing department</p>
              </div>
              <div className="flex gap-2">
                <button
                  onClick={copyLetter}
                  className="flex items-center gap-1.5 text-sm font-medium bg-slate-100 hover:bg-slate-200 text-slate-700 px-4 py-2 rounded-lg transition-colors"
                >
                  <Copy size={14} />
                  {copied ? 'Copied!' : 'Copy'}
                </button>
                <button
                  onClick={downloadLetter}
                  className="flex items-center gap-1.5 text-sm font-medium bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition-colors"
                >
                  <Download size={14} />
                  Download
                </button>
              </div>
            </div>
            <div className="p-6">
              <pre className="text-sm text-slate-700 whitespace-pre-wrap font-mono leading-relaxed bg-slate-50 rounded-xl p-6 overflow-x-auto">
                {disputeLetter}
              </pre>
            </div>
          </div>
        )}

        {/* Disclaimer */}
        <p className="text-xs text-slate-400 text-center mt-10 max-w-2xl mx-auto">
          This analysis is for informational purposes only and does not constitute legal or medical advice.
          Always verify findings with a healthcare billing specialist or attorney for formal disputes.
        </p>
      </div>
    </div>
  );
}
