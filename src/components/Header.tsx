import { Shield } from 'lucide-react';

interface HeaderProps {
  onHome: () => void;
}

export default function Header({ onHome }: HeaderProps) {
  return (
    <header className="sticky top-0 z-50 bg-white/90 backdrop-blur-sm border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
        <button
          onClick={onHome}
          className="flex items-center gap-2.5 group"
        >
          <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center group-hover:bg-blue-700 transition-colors">
            <Shield className="w-4.5 h-4.5 text-white" size={18} />
          </div>
          <span className="font-bold text-slate-900 text-lg tracking-tight" style={{ fontFamily: 'Sora, sans-serif' }}>
            Bill<span className="text-blue-600">Check</span>
          </span>
        </button>
        <nav className="flex items-center gap-6">
          <a href="#how-it-works" className="text-sm text-slate-500 hover:text-slate-900 transition-colors hidden sm:block">
            How it works
          </a>
          <button
            onClick={onHome}
            className="text-sm font-medium text-slate-700 hover:text-blue-600 transition-colors hidden sm:block"
          >
            Home
          </button>
        </nav>
      </div>
    </header>
  );
}
