import { Sun, Moon, LogOut, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useTheme } from '../context/ThemeContext.jsx';
import { Button } from '../components/ui/Button.jsx';

export function SettingsPage() {
  const { user, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight text-stone-900 dark:text-zinc-100">
          Settings
        </h1>
        <p className="mt-1 text-sm text-stone-500 dark:text-zinc-400">
          Manage your profile and appearance preferences.
        </p>
      </div>

      {/* Profile */}
      <section className="rounded-xl border border-stone-200/80 bg-white p-6 dark:border-zinc-800 dark:bg-[#161920]">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
            <User className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-base font-semibold text-stone-900 dark:text-zinc-100">
              {user?.name}
            </h2>
            <p className="text-sm text-stone-500 dark:text-zinc-400">{user?.email}</p>
          </div>
        </div>
      </section>

      {/* Appearance */}
      <section className="rounded-xl border border-stone-200/80 bg-white p-6 dark:border-zinc-800 dark:bg-[#161920]">
        <h2 className="text-base font-semibold text-stone-900 dark:text-zinc-100">Appearance</h2>
        <p className="mt-1 text-sm text-stone-500 dark:text-zinc-400">
          Choose how Notee looks on this device.
        </p>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <button
            type="button"
            onClick={() => setTheme('light')}
            className={`flex items-center gap-2.5 rounded-lg border p-3.5 text-sm font-medium transition-colors cursor-pointer ${
              theme === 'light'
                ? 'border-indigo-600 bg-indigo-50/60 text-indigo-700 dark:border-indigo-400'
                : 'border-stone-200 bg-white text-stone-700 hover:bg-stone-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800'
            }`}
          >
            <Sun className="h-4 w-4" />
            Light Mode
          </button>

          <button
            type="button"
            onClick={() => setTheme('dark')}
            className={`flex items-center gap-2.5 rounded-lg border p-3.5 text-sm font-medium transition-colors cursor-pointer ${
              theme === 'dark'
                ? 'border-indigo-500 bg-indigo-950/50 text-indigo-300'
                : 'border-stone-200 bg-white text-stone-700 hover:bg-stone-50 dark:border-zinc-700 dark:bg-zinc-900 dark:text-zinc-300 dark:hover:bg-zinc-800'
            }`}
          >
            <Moon className="h-4 w-4" />
            Dark Mode
          </button>
        </div>
      </section>

      {/* Session */}
      <section className="rounded-xl border border-stone-200/80 bg-white p-6 dark:border-zinc-800 dark:bg-[#161920]">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-base font-semibold text-stone-900 dark:text-zinc-100">Session</h2>
            <p className="mt-0.5 text-sm text-stone-500 dark:text-zinc-400">
              Sign out of your Notee account on this browser.
            </p>
          </div>
          <Button variant="secondary" onClick={handleLogout}>
            <LogOut className="h-4 w-4" />
            Sign out
          </Button>
        </div>
      </section>
    </div>
  );
}
