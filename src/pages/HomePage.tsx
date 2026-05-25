import { ArrowRight, CheckCircle, FileText, Search, AlertTriangle, Shield } from 'lucide-react';

interface HomePageProps {
  onGetStarted: () => void;
}

const steps = [
  {
    icon: FileText,
    title: 'Paste or type your bill',
    description: 'Copy the text from your hospital bill, or manually enter the codes and line items you received.',
  },
  {
    icon: Search,
    title: 'We analyze the codes',
    description: 'Our tool cross-references every ICD-10 diagnosis and CPT procedure code against standard medical billing databases.',
  },
  {
    icon: AlertTriangle,
    title: 'We flag issues',
    description: 'Duplicate charges, upcoding, unbundling, and unrecognized codes are automatically identified.',
  },
  {
    icon: Shield,
    title: 'Get a dispute letter',
    description: 'If problems are found, we generate a professional dispute letter you can send to your provider and insurer.',
  },
];

const commonIssues = [
  { name: 'Duplicate charges', pct: '30%', color: 'bg-red-100 text-red-700' },
  { name: 'Upcoding', pct: '40%', color: 'bg-amber-100 text-amber-700' },
  { name: 'Unbundling', pct: '25%', color: 'bg-orange-100 text-orange-700' },
  { name: 'Phantom charges', pct: '18%', color: 'bg-rose-100 text-rose-700' },
];

export default function HomePage({ onGetStarted }: HomePageProps) {
  return (
    <div className="min-h-screen">
      {/* Hero */}
      <section className="relative overflow-hidden bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 py-24 sm:py-32">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-blue-700/20 via-transparent to-transparent pointer-events-none" />
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxwYXRoIGQ9Ik0zNiAxOGMwLTkuOTQtOC4wNi0xOC0xOC0xOFMwIDguMDYgMCAxOHM4LjA2IDE4IDE4IDE4IDE4LTguMDYgMTgtMTh6IiBzdHJva2U9InJnYmEoMjU1LDI1NSwyNTUsMC4wMykiIHN0cm9rZS13aWR0aD0iMSIvPjwvZz48L3N2Zz4=')] opacity-30 pointer-events-none" />

        <div className="relative max-w-5xl mx-auto px-4 sm:px-6 text-center">
          <div className="inline-flex items-center gap-2 bg-blue-500/10 border border-blue-400/20 rounded-full px-4 py-1.5 mb-8 animate-fade-in">
            <Shield size={14} className="text-blue-400" />
            <span className="text-blue-300 text-sm font-medium">Free hospital bill analysis</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-bold text-white mb-6 leading-tight text-balance animate-fade-in-up">
            Is your hospital bill
            <span className="text-blue-400"> legitimate?</span>
          </h1>

          <p className="text-lg sm:text-xl text-slate-300 max-w-2xl mx-auto mb-10 leading-relaxed animate-fade-in-up-delay-1">
            Medical billing errors affect <strong className="text-white">80% of hospital bills</strong>.
            Paste your bill and we'll instantly flag suspicious codes, duplicate charges, and upcoding —
            plus generate a dispute letter if needed.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center animate-fade-in-up-delay-2">
            <button
              onClick={onGetStarted}
              className="group inline-flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-500 text-white font-semibold px-8 py-4 rounded-xl text-lg transition-all duration-200 shadow-lg shadow-blue-900/40 hover:shadow-blue-800/50 hover:-translate-y-0.5"
            >
              Analyze My Bill
              <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
            </button>
            <a
              href="#how-it-works"
              className="inline-flex items-center justify-center gap-2 bg-white/10 hover:bg-white/15 text-white font-medium px-8 py-4 rounded-xl text-lg transition-all duration-200 border border-white/20"
            >
              How it works
            </a>
          </div>

          {/* Stats row */}
          <div className="mt-16 grid grid-cols-3 gap-6 max-w-lg mx-auto animate-fade-in-up-delay-3">
            {[
              { value: '80%', label: 'Bills have errors' },
              { value: '$1,300+', label: 'Avg overcharge' },
              { value: '100%', label: 'Free to use' },
            ].map(stat => (
              <div key={stat.label} className="text-center">
                <div className="text-2xl sm:text-3xl font-bold text-white">{stat.value}</div>
                <div className="text-xs sm:text-sm text-slate-400 mt-1">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Common issues */}
      <section className="py-16 bg-white border-b border-slate-100">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <p className="text-center text-sm font-semibold text-slate-500 uppercase tracking-widest mb-8">
            Common billing problems we detect
          </p>
          <div className="flex flex-wrap justify-center gap-3">
            {commonIssues.map(issue => (
              <span key={issue.name} className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-sm font-medium ${issue.color}`}>
                <AlertTriangle size={14} />
                {issue.name} — up to {issue.pct} of bills
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="py-24 bg-slate-50">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-4">How BillCheck works</h2>
            <p className="text-lg text-slate-500 max-w-xl mx-auto">
              Four simple steps from confusing bill to confident dispute.
            </p>
          </div>

          <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-8">
            {steps.map((step, i) => {
              const Icon = step.icon;
              return (
                <div key={step.title} className="relative">
                  {i < steps.length - 1 && (
                    <div className="hidden lg:block absolute top-6 left-full w-full h-px bg-gradient-to-r from-blue-200 to-transparent z-0" style={{ width: 'calc(100% - 2rem)', left: 'calc(100% - 0.5rem)' }} />
                  )}
                  <div className="relative bg-white rounded-2xl p-6 shadow-sm border border-slate-200 hover:shadow-md hover:-translate-y-1 transition-all duration-200">
                    <div className="w-12 h-12 bg-blue-50 rounded-xl flex items-center justify-center mb-4">
                      <Icon size={22} className="text-blue-600" />
                    </div>
                    <div className="text-xs font-bold text-blue-600 uppercase tracking-widest mb-2">
                      Step {i + 1}
                    </div>
                    <h3 className="font-semibold text-slate-900 mb-2">{step.title}</h3>
                    <p className="text-sm text-slate-500 leading-relaxed">{step.description}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* What we check */}
      <section className="py-24 bg-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6">
          <div className="grid lg:grid-cols-2 gap-16 items-center">
            <div>
              <h2 className="text-3xl sm:text-4xl font-bold text-slate-900 mb-6">
                What BillCheck analyzes
              </h2>
              <p className="text-slate-500 leading-relaxed mb-8">
                Medical billing is intentionally complex. Providers use thousands of standardized codes
                to describe diagnoses and procedures. We verify each one against official databases.
              </p>
              <ul className="space-y-4">
                {[
                  { label: 'ICD-10 Diagnosis Codes', desc: 'Verify every diagnosis code is a real, recognized medical condition' },
                  { label: 'CPT Procedure Codes', desc: 'Check that every procedure billed was a real, describable service' },
                  { label: 'Duplicate Billing', desc: 'Detect the same code billed multiple times on the same date' },
                  { label: 'Upcoding', desc: 'Flag high-complexity codes that don\'t match the diagnosis' },
                  { label: 'Unbundling', desc: 'Spot separate charges that should be a single bundled code' },
                  { label: 'Dispute Letter Generation', desc: 'Auto-generate a professional letter citing your legal rights' },
                ].map(item => (
                  <li key={item.label} className="flex items-start gap-3">
                    <CheckCircle size={18} className="text-green-500 mt-0.5 shrink-0" />
                    <div>
                      <span className="font-medium text-slate-900">{item.label}</span>
                      <span className="text-slate-500 text-sm ml-2">— {item.desc}</span>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-gradient-to-br from-slate-900 to-blue-950 rounded-3xl p-8 text-white">
              <div className="text-xs font-bold uppercase tracking-widest text-blue-400 mb-6">Sample analysis</div>
              <div className="space-y-3">
                {[
                  { code: '99285', type: 'CPT', label: 'ED Visit, High Complexity', status: 'warning', note: 'Possible upcoding — diagnosis is routine' },
                  { code: 'J00', type: 'ICD-10', label: 'Common Cold', status: 'ok', note: 'Recognized diagnosis code' },
                  { code: '85025', type: 'CPT', label: 'CBC Blood Test', status: 'warning', note: 'Appears twice — duplicate charge' },
                  { code: '85025', type: 'CPT', label: 'CBC Blood Test', status: 'error', note: 'Duplicate of above — flag for dispute' },
                  { code: 'X9ZZ1', type: 'ICD-10', label: 'Unknown code', status: 'error', note: 'Not a real medical code' },
                ].map((row, i) => (
                  <div key={i} className="flex items-start gap-3 bg-white/5 rounded-xl px-4 py-3">
                    <div className="shrink-0 mt-0.5">
                      {row.status === 'ok' && <CheckCircle size={15} className="text-green-400" />}
                      {row.status === 'warning' && <AlertTriangle size={15} className="text-amber-400" />}
                      {row.status === 'error' && <AlertTriangle size={15} className="text-red-400" />}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <code className="text-xs bg-white/10 px-2 py-0.5 rounded font-mono">{row.code}</code>
                        <span className="text-xs text-slate-400">{row.type}</span>
                        <span className="text-sm font-medium text-white">{row.label}</span>
                      </div>
                      <p className="text-xs text-slate-400 mt-1">{row.note}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 bg-blue-600">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
          <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
            Don't pay a dollar more than you owe
          </h2>
          <p className="text-blue-100 text-lg mb-10 max-w-xl mx-auto">
            It takes less than 2 minutes to check your bill. No account required.
          </p>
          <button
            onClick={onGetStarted}
            className="group inline-flex items-center justify-center gap-2 bg-white text-blue-700 hover:bg-blue-50 font-bold px-10 py-4 rounded-xl text-lg transition-all duration-200 shadow-xl hover:-translate-y-0.5"
          >
            Check My Bill Now
            <ArrowRight size={20} className="group-hover:translate-x-1 transition-transform" />
          </button>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-400 py-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 text-center">
          <div className="flex items-center justify-center gap-2 mb-3">
            <Shield size={16} className="text-blue-500" />
            <span className="font-bold text-white text-sm" style={{ fontFamily: 'Sora, sans-serif' }}>
              Bill<span className="text-blue-500">Check</span>
            </span>
          </div>
          <p className="text-xs text-slate-500 max-w-lg mx-auto">
            BillCheck is an informational tool and does not constitute legal or medical advice.
            Always consult a healthcare billing advocate or attorney for complex disputes.
          </p>
        </div>
      </footer>
    </div>
  );
}
