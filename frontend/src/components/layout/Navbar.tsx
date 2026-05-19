import { BookOpen, Download, LayoutDashboard, Moon, PenTool, Sun, User } from 'lucide-react';

export type AppPage = 'dashboard' | 'workspace' | 'learning';

interface NavbarProps {
  darkMode: boolean;
  activePage: AppPage;
  onToggleDarkMode: () => void;
  onPageChange: (page: AppPage) => void;
  onExport: () => void;
}

export function Navbar({ darkMode, activePage, onToggleDarkMode, onPageChange, onExport }: NavbarProps) {
  const pages = [
    { id: 'dashboard' as const, label: 'Dashboard', icon: LayoutDashboard },
    { id: 'workspace' as const, label: 'Workspace', icon: PenTool },
    { id: 'learning' as const, label: 'Learning', icon: BookOpen },
  ];

  return (
    <nav className="h-16 border-b border-white/10 bg-[#0F172A]/80 backdrop-blur-xl flex items-center justify-between px-6">
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
          <svg className="w-6 h-6 text-white" viewBox="0 0 24 24" fill="none">
            <path d="M12 2L2 7V17L12 22L22 17V7L12 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            <path d="M12 12L2 7M12 12L22 7M12 12V22" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </div>
        <div>
          <h1 className="text-white font-semibold text-lg">Automatic Control System Analyzer</h1>
          <p className="text-gray-400 text-xs">Signal Flow Graph Designer</p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="hidden md:flex items-center gap-1 rounded-xl border border-white/10 bg-white/5 p-1">
          {pages.map((page) => {
            const Icon = page.icon;
            return (
              <button
                key={page.id}
                onClick={() => onPageChange(page.id)}
                className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm transition ${
                  activePage === page.id ? 'bg-blue-500/20 text-blue-100' : 'text-gray-400 hover:bg-white/5 hover:text-white'
                }`}
              >
                <Icon className="h-4 w-4" />
                {page.label}
              </button>
            );
          })}
        </div>

        <button
          onClick={onToggleDarkMode}
          className="p-2.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 transition-all duration-200 hover:border-blue-500/50"
        >
          {darkMode ? (
            <Sun className="w-5 h-5 text-yellow-400" />
          ) : (
            <Moon className="w-5 h-5 text-blue-400" />
          )}
        </button>

        <button
          onClick={onExport}
          className="px-4 py-2.5 rounded-lg bg-gradient-to-r from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700 text-white flex items-center gap-2 transition-all duration-200 shadow-lg shadow-blue-500/20"
        >
          <Download className="w-4 h-4" />
          Export
        </button>

        <button className="p-2.5 rounded-lg bg-white/5 hover:bg-white/10 border border-white/10 transition-all duration-200 hover:border-purple-500/50">
          <User className="w-5 h-5 text-gray-400" />
        </button>
      </div>
    </nav>
  );
}
