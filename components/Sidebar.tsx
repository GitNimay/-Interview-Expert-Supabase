
import React, { useState, useRef, useEffect } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Briefcase, CalendarCheck, MessageSquare, Mic, User, Settings, Sun, Moon, LogOut, Award, ChevronUp, ChevronDown } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

interface SidebarProps {
  type: 'candidate' | 'recruiter';
  theme: 'dark' | 'light';
  toggleTheme: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ type, theme, toggleTheme }) => {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  const handleLogout = async () => {
    await signOut();
    navigate('/login');
  };

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setIsMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const candidateLinks = [
    { to: '/candidate/overview', icon: LayoutDashboard, label: 'Overview' },
    { to: '/candidate/jobs', icon: Briefcase, label: 'Job Discovery' },
    { to: '/candidate/interviews', icon: CalendarCheck, label: 'My Interviews' },
    { to: '/candidate/results', icon: Award, label: 'Performance & Results' },
    { to: '/candidate/assistant', icon: MessageSquare, label: 'AI Assistant' },
  ];

  const recruiterLinks = [
    { to: '/recruiter/overview', icon: LayoutDashboard, label: 'Overview' },
    { to: '/recruiter/jobs', icon: Briefcase, label: 'Manage Jobs' },
    { to: '/recruiter/candidates', icon: User, label: 'Candidates' },
    { to: '/recruiter/requests', icon: MessageSquare, label: 'Interview Requests' },
  ];

  const links = type === 'candidate' ? candidateLinks : recruiterLinks;
  const settingsPath = type === 'candidate' ? '/candidate/settings' : '/recruiter/settings';

  return (
    <aside className="w-64 bg-dark-surface border-r border-dark-border h-screen flex flex-col sticky top-0 transition-all duration-300 z-20">
      <div className="p-6">
        <div className="flex items-center gap-3">
          <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${type === 'candidate' ? 'bg-blue-600' : 'bg-emerald-600'}`}>
            <span className="font-bold text-white">H</span>
          </div>
          <span className="font-bold text-xl tracking-tight text-white">HireAI</span>
        </div>
      </div>

      <nav className="flex-1 px-4 space-y-1">
        {links.map((link) => (
          <NavLink
            key={link.to}
            to={link.to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-4 py-3 rounded-xl text-sm transition-all duration-200 ${isActive
                ? 'bg-blue-600/10 text-blue-500 font-medium'
                : 'text-gray-400 hover:bg-white/5 hover:text-gray-200'
              }`
            }
          >
            <link.icon size={18} />
            {link.label}
          </NavLink>
        ))}
      </nav>

      <div className="p-4 border-t border-dark-border relative" ref={menuRef}>
        {isMenuOpen && (
          <div className="absolute bottom-full left-4 right-4 mb-2 bg-dark-surface border border-dark-border rounded-2xl shadow-xl overflow-hidden animate-in fade-in slide-in-from-bottom-2 z-50">
            <div className="p-1">
              <button
                onClick={() => {
                  navigate(settingsPath);
                  setIsMenuOpen(false);
                }}
                className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-300 hover:bg-white/5 hover:text-white rounded-xl transition-all text-left"
              >
                <Settings size={16} /> User Settings
              </button>
              <button
                onClick={() => {
                  toggleTheme();
                }}
                className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-300 hover:bg-white/5 hover:text-white rounded-xl transition-all text-left"
              >
                {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
                {theme === 'dark' ? 'Light Mode' : 'Dark Mode'}
              </button>
              <div className="h-px bg-dark-border my-1 mx-2"></div>
              <button
                onClick={handleLogout}
                className="w-full flex items-center gap-3 px-4 py-3 text-sm text-red-400 hover:bg-red-500/10 rounded-xl transition-all text-left"
              >
                <LogOut size={16} />
                Log Out
              </button>
            </div>
          </div>
        )}

        <button
          onClick={() => setIsMenuOpen(!isMenuOpen)}
          className={`w-full flex items-center gap-3 p-3 rounded-xl transition-all text-left border ${isMenuOpen ? 'bg-white/5 border-dark-border' : 'border-transparent hover:bg-white/5'}`}
        >
          <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-white shadow-lg ${type === 'candidate' ? 'bg-blue-600' : 'bg-emerald-600'}`}>
            {user?.name?.[0] || 'U'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-bold text-white truncate">{user?.name || 'User'}</p>
            <p className="text-xs text-gray-500 truncate">{user?.email || 'email@example.com'}</p>
          </div>
          {isMenuOpen ? <ChevronDown size={16} className="text-gray-500" /> : <ChevronUp size={16} className="text-gray-500" />}
        </button>
      </div>
    </aside>
  );
};

export default Sidebar;
