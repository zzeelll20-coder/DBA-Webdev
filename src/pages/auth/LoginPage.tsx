import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Sparkles, Snowflake } from 'lucide-react';
import { useLibrary } from '../../context/AppContext';
import { LiblibLogo } from '../../components/AppShell';
import { HolidayLightsBar, ReindeerSvg, SnowOverlay } from '../../components/HolidayDecor';
import { ChristmasCursorTrail, HolidayMusicButton } from '../../components/HolidayEffects';
import { Button, Card, InputField, NoticeBanner } from '../../components/ui';
import { getHomeRouteForRole } from '../shared/AccessDeniedPage';

const HOLIDAY_QUOTES = [
  '“A room without books is like a body without a soul.” — Marcus Tullius Cicero',
  'Fun fact: The tradition of giving books at Christmas (Jólabókaflóð) started in Iceland in 1944!',
  '“Books are a uniquely portable magic.” — Stephen King',
  '“Christmas isn’t a season. It’s a feeling.” — Edna Ferber',
  '“Reading gives us someplace to go when we have to stay where we are.” — Mason Cooley',
  'Fun fact: Jingle Bells was originally written for Thanksgiving, not Christmas!',
];

export function LoginPage() {
  const { service, snowEnabled, toggleSnow, lightsMode, cycleLights } = useLibrary();
  const navigate = useNavigate();
  const location = useLocation();
  const registeredMessage = (location.state as { message?: string } | null)?.message || '';
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [noseGlow, setNoseGlow] = useState(true);
  const [treats, setTreats] = useState(0);
  const [quote] = useState(
    () => HOLIDAY_QUOTES[Math.floor(Math.random() * HOLIDAY_QUOTES.length)]
  );

  const handleCategoryLogin = (category: 'Student' | 'Librarian' | 'Donor' | 'Admin') => {
    setError('');
    const res = service.loginWithCategory(email, password, category);
    if (!res.ok || !res.data) {
      setError(res.error || 'Login failed.');
      return;
    }
    navigate(getHomeRouteForRole(res.data.role));
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-950 via-emerald-900 to-rose-950 flex flex-col">
      <SnowOverlay />
      <ChristmasCursorTrail />
      <header className="sticky top-0 z-30 border-b border-white/10 bg-emerald-950/90 text-white shadow-sm backdrop-blur-xs">
        <HolidayLightsBar />
        <div className="h-14 px-4 lg:px-6 flex items-center justify-between">
          <LiblibLogo dark />
          <div className="flex items-center gap-2">
            <HolidayMusicButton />
            <button
              type="button"
              onClick={toggleSnow}
              className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors cursor-pointer ${
                snowEnabled
                  ? 'border-sky-300/40 bg-sky-500/25 text-white hover:bg-sky-500/35'
                  : 'border-white/20 bg-white/10 text-emerald-100 hover:bg-white/20'
              }`}
            >
              <Snowflake className="h-3.5 w-3.5" />
              {snowEnabled ? 'Snow: On' : 'Snow: Off'}
            </button>
            <button
              type="button"
              onClick={cycleLights}
              className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors cursor-pointer ${
                lightsMode !== 'off'
                  ? 'border-amber-300/40 bg-amber-500/25 text-amber-100 hover:bg-amber-500/35'
                  : 'border-white/20 bg-white/10 text-emerald-100 hover:bg-white/20'
              }`}
            >
              <Sparkles className="h-3.5 w-3.5" />
              Lights: {lightsMode}
            </button>
          </div>
        </div>
      </header>

      <div className="flex flex-1 items-center justify-center p-4 sm:p-6">
        <div className="grid w-full max-w-4xl grid-cols-1 md:grid-cols-5 overflow-hidden rounded-2xl border border-emerald-200/80 bg-white shadow-lg">
          {/* Festive Left Panel */}
          <div className="md:col-span-2 bg-gradient-to-b from-emerald-900 via-emerald-800 to-rose-900 p-6 text-white flex flex-col justify-between gap-6">
            <div className="space-y-3">
              <span className="inline-flex items-center rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-medium text-emerald-50">
                🎄 Happy Holidays
              </span>
              <h2 className="text-2xl font-semibold tracking-tight leading-snug">
                Winter Reading &amp; Library Desk
              </h2>
              <p className="text-xs leading-relaxed text-emerald-100/90">
                Borrow books, track 7-day due dates, donate titles for the holiday book drive, or manage circulation.
              </p>
            </div>

            <div className="rounded-xl border border-white/15 bg-white/10 p-4 space-y-3 backdrop-blur-xs">
              <div className="flex items-center gap-3">
                <ReindeerSvg
                  noseGlowing={noseGlow}
                  onNoseClick={() => setNoseGlow((v) => !v)}
                  size={60}
                />
                <div className="space-y-0.5">
                  <div className="text-sm font-semibold">Meet Dasher</div>
                  <div className="text-xs text-emerald-100/90">
                    Tap Dasher’s nose to toggle glow!
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setTreats((t) => t + 1);
                    setNoseGlow(true);
                  }}
                  className="rounded-lg bg-white/20 hover:bg-white/30 px-2.5 py-1 text-xs font-medium text-white transition-colors cursor-pointer"
                >
                  🥕 Feed carrot
                </button>
                <span className="text-xs text-emerald-100 tabular-nums">{treats} fed</span>
              </div>
            </div>

            <div className="text-[11px] text-emerald-100/80">
              Holiday Desk Hours: Mon–Sat · 8:00 AM – 6:00 PM
            </div>
          </div>

          {/* Crisp White Login Form */}
          <Card className="md:col-span-3 border-0 rounded-none p-6 sm:p-8 space-y-5 shadow-none">
            <div>
              <h1 className="text-xl font-semibold tracking-tight text-slate-900">
                Log in to Liblib
              </h1>
              <p className="mt-1 text-sm text-slate-500">Use your school account</p>
            </div>

            {registeredMessage && <NoticeBanner tone="success">{registeredMessage}</NoticeBanner>}
            {error && <NoticeBanner tone="error">{error}</NoticeBanner>}

            <div className="space-y-3.5">
              <InputField
                label="Email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="e.g. juan@school.edu"
              />
              <InputField
                label="Password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
              />
            </div>

            <div className="space-y-2.5 pt-1">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                <Button variant="primary" onClick={() => handleCategoryLogin('Student')}>
                  Log in as Student
                </Button>
                <Button variant="secondary" onClick={() => handleCategoryLogin('Librarian')}>
                  Log in as Librarian
                </Button>
                <Button variant="secondary" onClick={() => handleCategoryLogin('Donor')}>
                  Log in as Donor
                </Button>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 border-t border-slate-100">
                <span className="text-xs text-slate-400">Administrator:</span>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => handleCategoryLogin('Admin')}
                >
                  Log in as Admin
                </Button>
              </div>

              <div className="flex items-center justify-between pt-1 text-sm">
                <Link
                  to="/forgot-password"
                  className="font-medium text-emerald-700 hover:text-emerald-800"
                >
                  Forgot password?
                </Link>
                <Link
                  to="/register"
                  className="font-medium text-slate-700 hover:text-slate-900"
                >
                  Register
                </Link>
              </div>
            </div>

            <NoticeBanner tone="info">
              {quote}
            </NoticeBanner>
          </Card>
        </div>
      </div>
    </div>
  );
}
