import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useLibrary } from '../../context/AppContext';
import { LiblibLogo } from '../../components/AppShell';
import { HolidayLightsBar, SnowOverlay } from '../../components/HolidayDecor';
import { ChristmasCursorTrail, HolidayMusicButton } from '../../components/HolidayEffects';
import { getHomeRouteForRole } from '../shared/AccessDeniedPage';

const BOOK_COVERS: Record<string, string> = {
  'Database Systems': '/covers/database-systems.jpg',
  'Noli Me Tangere': '/covers/noli-me-tangere.jpg',
  'Intro to Algorithms': '/covers/intro-to-algorithms.jpg',
  'Principles of Economics': '/covers/principles-of-economics.jpg',
  Calculus: '/covers/calculus.jpg',
  'Clean Code': '/covers/clean-code.jpg',
};

export function LoginPage() {
  const { service, state, snowEnabled, toggleSnow } = useLibrary();
  const navigate = useNavigate();
  const location = useLocation();
  const registeredMessage = (location.state as { message?: string } | null)?.message || '';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [shakeKey, setShakeKey] = useState(0);

  const handleCategoryLogin = (category: 'Student' | 'Librarian' | 'Donor' | 'Admin') => {
    setError('');
    const res = service.loginWithCategory(email, password, category);
    if (!res.ok || !res.data) {
      setError(res.error || 'Login failed.');
      setShakeKey((k) => k + 1);
      return;
    }
    navigate(getHomeRouteForRole(res.data.role));
  };

  const showcaseBooks = state.books.slice(0, 4);

  return (
    <div className="min-h-screen flex flex-col" style={{ background: 'var(--bg-page)', color: 'var(--text-primary)' }}>
      <SnowOverlay />
      <ChristmasCursorTrail />
      <header className="sticky top-0 z-30 border-b" style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-color)' }}>
        <HolidayLightsBar />
        <div className="mx-auto max-w-[1440px] px-6 py-3 flex items-center justify-between gap-4 flex-wrap">
          <LiblibLogo dark />
          <div className="flex items-center gap-2 rounded-full px-3 py-1 border border-white/10 bg-white/5">
            <HolidayMusicButton />
            <button
              type="button"
              onClick={toggleSnow}
              className="px-2 py-1 text-sm text-[#a3a3a3] hover:text-white cursor-pointer"
            >
              {snowEnabled ? 'Snow: On' : 'Snow: Off'}
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 mx-auto w-full max-w-[960px] px-6 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-7 items-start">
          <div
            key={shakeKey}
            className={`rounded-xl border p-7 space-y-5 ${error ? 'shake-error' : ''}`}
            style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-color)' }}
          >
            <div>
              <h1 className="text-4xl font-bold tracking-tight" style={{ fontFamily: 'var(--font-heading)' }}>
                Sign in to Liblib
              </h1>
              <p className="mt-1 text-lg" style={{ color: 'var(--text-secondary)' }}>
                Use your school or library account
              </p>
            </div>

            {registeredMessage && (
              <div className="rounded-lg border border-emerald-700/50 bg-emerald-950/40 px-4 py-3 text-sm text-emerald-200">
                {registeredMessage}
              </div>
            )}
            {error && (
              <div className="rounded-lg border border-red-800/60 px-4 py-3 text-sm" style={{ background: 'var(--danger-bg)', color: 'var(--danger-red)' }}>
                {error}
              </div>
            )}

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold mb-1.5" htmlFor="login-email">Email</label>
                <input
                  id="login-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. juan@school.edu"
                  className="w-full min-h-[48px] rounded-lg border px-3.5 text-base"
                  style={{ background: 'var(--bg-page)', borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}
                />
              </div>
              <div>
                <label className="block text-sm font-semibold mb-1.5" htmlFor="login-pass">Password</label>
                <input
                  id="login-pass"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  className="w-full min-h-[48px] rounded-lg border px-3.5 text-base"
                  style={{ background: 'var(--bg-page)', borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => handleCategoryLogin('Student')}
                className="min-h-[48px] rounded-lg px-4 text-sm font-semibold text-white cursor-pointer"
                style={{ background: 'var(--accent-green)' }}
              >
                Log in as student
              </button>
              <button
                type="button"
                onClick={() => handleCategoryLogin('Librarian')}
                className="min-h-[48px] rounded-lg border px-4 text-sm font-semibold cursor-pointer"
                style={{ background: 'var(--bg-muted)', borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}
              >
                Log in as librarian
              </button>
              <button
                type="button"
                onClick={() => handleCategoryLogin('Donor')}
                className="min-h-[48px] rounded-lg border px-4 text-sm font-semibold cursor-pointer"
                style={{ background: 'var(--bg-muted)', borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}
              >
                Log in as donor
              </button>
            </div>

            <div className="flex items-center justify-between pt-3 border-t" style={{ borderColor: 'var(--border-color)' }}>
              <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>Administrator</span>
              <button
                type="button"
                onClick={() => handleCategoryLogin('Admin')}
                className="min-h-[44px] rounded-lg border px-4 text-sm font-semibold cursor-pointer"
                style={{ background: 'var(--bg-muted)', borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}
              >
                Log in as admin
              </button>
            </div>

            <div className="flex items-center justify-between pt-3 border-t text-sm" style={{ borderColor: 'var(--border-color)' }}>
              <Link to="/forgot-password" className="font-semibold" style={{ color: 'var(--accent-green)' }}>
                Forgot password?
              </Link>
              <Link to="/register" className="font-semibold" style={{ color: 'var(--text-primary)' }}>
                Create an account
              </Link>
            </div>

            <div className="pt-3 border-t text-sm leading-relaxed" style={{ borderColor: 'var(--border-color)', color: 'var(--text-secondary)' }}>
              <strong style={{ color: 'var(--text-primary)' }}>Library desk &amp; hours</strong>
              <br />
              Mon–Sat · 8:00 AM – 6:00 PM · 7-day loans (max 3 active) · PHP 10/day overdue fine.
            </div>
          </div>

          <div>
            <h2 className="text-2xl font-bold mb-4" style={{ fontFamily: 'var(--font-heading)' }}>
              Featured on the shelves
            </h2>
            <div className="grid grid-cols-2 gap-5">
              {showcaseBooks.map((b) => {
                const cover = BOOK_COVERS[b.title];
                return (
                  <div key={b.id} className="book-card-lg flex flex-col gap-2">
                    <div
                      className="book-cover-160 w-full max-w-[160px] aspect-[2/3] rounded-lg border overflow-hidden flex flex-col justify-between"
                      style={{ background: 'var(--bg-muted)', borderColor: 'var(--border-color)', padding: cover ? 0 : '14px' }}
                    >
                      {cover ? (
                        <img src={cover} alt={b.title} className="w-full h-full object-cover block" />
                      ) : (
                        <>
                          <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>{b.category}</span>
                          <div>
                            <div className="font-bold text-base leading-snug">{b.title}</div>
                            <div className="text-sm" style={{ color: 'var(--text-secondary)' }}>{b.author}</div>
                          </div>
                        </>
                      )}
                    </div>
                    <div className="font-semibold text-sm leading-snug">{b.title}</div>
                    <span className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                      {b.availableCopies}/{b.totalCopies} available
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
