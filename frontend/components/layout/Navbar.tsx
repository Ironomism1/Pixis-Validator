
import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Layers, LayoutDashboard, Settings, Sun, Moon, Cpu, LogOut, User } from 'lucide-react';
import { useTheme } from '../../context/ThemeContext';
import { useAuth } from '../../context/AuthContext';
import { Button } from '../ui/Button';

interface NavbarProps {
  onOpenSettings: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenSettings }) => {
  const { settings, toggleTheme } = useTheme();
  const { user, logout, isAuthenticated } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const isActive = (path: string) => location.pathname === path ? 'text-primary bg-slate-100 dark:bg-slate-800' : 'text-slate-500 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-50 dark:hover:bg-slate-800';

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <nav className="sticky top-0 z-40 w-full backdrop-blur-lg bg-white/75 dark:bg-background/80 border-b border-slate-200 dark:border-slate-800">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex items-center gap-8">
            <Link to="/" className="flex items-center gap-2 group">
              <div className="w-8 h-8 bg-gradient-to-br from-primary to-teal-700 rounded-lg flex items-center justify-center shadow-lg shadow-primary/20 group-hover:shadow-primary/40 transition-shadow">
                <span className="text-white font-bold text-lg">P</span>
              </div>
              <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-slate-900 to-slate-600 dark:from-white dark:to-slate-400">
                Pixis<span className="font-light">Vis</span>
              </span>
            </Link>

            {isAuthenticated && (
              <div className="hidden md:flex items-center space-x-2 text-sm font-medium">
                <Link to="/" className={`px-3 py-2 rounded-md transition-all flex items-center gap-2 ${isActive('/')}`}>
                  <LayoutDashboard className="w-4 h-4" />
                  Dashboard
                </Link>
                <Link to="/explorer" className={`px-3 py-2 rounded-md transition-all flex items-center gap-2 ${isActive('/explorer')}`}>
                  <Cpu className="w-4 h-4" />
                  Explorer
                </Link>
                <Link to="/models" className={`px-3 py-2 rounded-md transition-all flex items-center gap-2 ${isActive('/models')}`}>
                  <Layers className="w-4 h-4" />
                  Models
                </Link>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            <Button variant="ghost" size="sm" onClick={toggleTheme} aria-label="Toggle theme">
              {settings.theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </Button>
            
            {isAuthenticated ? (
              <>
                 <Button variant="ghost" size="sm" onClick={onOpenSettings} aria-label="Settings">
                  <Settings className="w-5 h-5" />
                </Button>
                <div className="h-6 w-px bg-slate-300 dark:bg-slate-700 mx-2" />
                <div className="flex items-center gap-2 mr-2">
                   <div className="w-8 h-8 rounded-full bg-slate-200 dark:bg-slate-700 flex items-center justify-center text-slate-600 dark:text-slate-300 text-xs font-bold">
                     {user?.name.charAt(0).toUpperCase()}
                   </div>
                </div>
                <Button variant="ghost" size="sm" onClick={handleLogout} className="text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20">
                  <LogOut className="w-5 h-5" />
                </Button>
              </>
            ) : (
              <div className="flex gap-2">
                <Link to="/login">
                  <Button variant="ghost" size="sm">Sign In</Button>
                </Link>
                <Link to="/register">
                  <Button size="sm">Create Account</Button>
                </Link>
              </div>
            )}
          </div>
        </div>
      </div>
    </nav>
  );
};
