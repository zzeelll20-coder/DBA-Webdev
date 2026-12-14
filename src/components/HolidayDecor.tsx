import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Gift, Sparkles } from 'lucide-react';
import { useLibrary } from '../context/AppContext';
import { Button, Card } from './ui';

const SNOWFLAKES = Array.from({ length: 28 }, (_, i) => ({
  id: i,
  left: `${(i * 3.7) % 98}%`,
  duration: `${8 + (i % 5) * 2}s`,
  delay: `${(i % 7) * -1.6}s`,
  size: i % 3 === 0 ? 'text-2xl' : i % 3 === 1 ? 'text-xl' : 'text-lg',
  char: i % 3 === 0 ? '❄' : i % 3 === 1 ? '❅' : '❆',
}));

export function SnowOverlay() {
  const { snowEnabled } = useLibrary();
  if (!snowEnabled) return null;

  return (
    <div
      aria-hidden="true"
      className="no-print pointer-events-none fixed inset-0 z-20 overflow-hidden"
    >
      {SNOWFLAKES.map((flake) => (
        <span
          key={flake.id}
          className={`animate-snowfall absolute -top-8 select-none text-white/85 drop-shadow-[0_0_6px_rgba(255,255,255,0.6)] ${flake.size}`}
          style={{
            left: flake.left,
            animationDuration: flake.duration,
            animationDelay: flake.delay,
          }}
        >
          {flake.char}
        </span>
      ))}
    </div>
  );
}

const BULB_COLORS = [
  '#FF3B30', // bright red
  '#22C55E', // bright green
  '#FACC15', // warm gold
  '#38BDF8', // ice blue
  '#FF3B30',
  '#22C55E',
  '#FACC15',
  '#38BDF8',
  '#FF3B30',
  '#22C55E',
  '#FACC15',
  '#38BDF8',
  '#FF3B30',
  '#22C55E',
  '#FACC15',
  '#38BDF8',
];

export function HolidayLightsBar() {
  const { lightsMode } = useLibrary();
  const [mutedBulbs, setMutedBulbs] = useState<Record<number, boolean>>({});

  const toggleBulb = (idx: number) => {
    setMutedBulbs((prev) => ({ ...prev, [idx]: !prev[idx] }));
  };

  return (
    <div className="no-print relative flex h-9 w-full items-start justify-around overflow-hidden border-b border-emerald-950/60 bg-slate-950/90 px-3">
      {/* Garland wire */}
      <div className="pointer-events-none absolute inset-x-0 top-1.5 h-0.5 bg-emerald-800/80" />
      {BULB_COLORS.map((color, idx) => {
        const isOn = lightsMode !== 'off' && !mutedBulbs[idx];
        const twinkle = lightsMode === 'twinkle' && isOn;
        return (
          <button
            key={idx}
            type="button"
            onClick={() => toggleBulb(idx)}
            title="Click bulb to toggle"
            className="group relative flex flex-col items-center pt-1 cursor-pointer focus:outline-none"
          >
            {/* Socket cap */}
            <span className="h-1.5 w-2.5 rounded-t-sm bg-emerald-900 border border-emerald-700/80" />
            {/* Glowing bulb */}
            <span
              className={`h-4 w-3.5 rounded-b-full rounded-t-sm transition-all ${
                twinkle ? 'animate-twinkle' : ''
              }`}
              style={{
                backgroundColor: isOn ? color : '#334155',
                color: isOn ? color : 'transparent',
                boxShadow: isOn
                  ? `0 0 10px ${color}, 0 0 20px ${color}`
                  : 'none',
                animationDelay: `${(idx % 4) * 0.35}s`,
              }}
            />
          </button>
        );
      })}
    </div>
  );
}

const REINDEER_QUIPS = [
  'Dasher says: Return overdue books before Santa checks the list!',
  '7-day loans keep the North Pole shelves merry & stocked!',
  'Tap my nose anytime for extra holiday reading luck!',
  'Donating old textbooks? Librarians are reviewing D-018!',
  'Warm cocoa + a good book = best winter combo.',
];

export function ReindeerSvg({
  noseGlowing,
  onNoseClick,
  size = 64,
}: {
  noseGlowing: boolean;
  onNoseClick?: () => void;
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 80 80"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="select-none shrink-0"
    >
      {/* Antlers */}
      <path
        d="M27 26C22 18 16 14 13 11M22 19L16 21M24 22L22 14"
        stroke="#78350F"
        strokeWidth="3"
        strokeLinecap="round"
      />
      <path
        d="M53 26C58 18 64 14 67 11M58 19L64 21M56 22L58 14"
        stroke="#78350F"
        strokeWidth="3"
        strokeLinecap="round"
      />
      {/* Ears */}
      <ellipse cx="22" cy="31" rx="6" ry="3.5" transform="rotate(-20 22 31)" fill="#B45309" />
      <ellipse cx="58" cy="31" rx="6" ry="3.5" transform="rotate(20 58 31)" fill="#B45309" />
      {/* Head */}
      <circle cx="40" cy="40" r="18" fill="#B45309" />
      {/* Snout */}
      <ellipse cx="40" cy="48" rx="11" ry="8" fill="#FDE68A" />
      {/* Eyes */}
      <circle cx="33" cy="36" r="2.5" fill="#0F172A" />
      <circle cx="47" cy="36" r="2.5" fill="#0F172A" />
      <circle cx="33.8" cy="35.2" r="0.8" fill="#FFFFFF" />
      <circle cx="47.8" cy="35.2" r="0.8" fill="#FFFFFF" />
      {/* Scarf */}
      <path
        d="M25 55C32 59 48 59 55 55"
        stroke="#15803D"
        strokeWidth="5"
        strokeLinecap="round"
      />
      <path d="M47 56L51 67" stroke="#DC2626" strokeWidth="4" strokeLinecap="round" />
      {/* Interactive Red Nose */}
      <circle
        cx="40"
        cy="46"
        r={noseGlowing ? 5.5 : 4.5}
        fill={noseGlowing ? '#EF4444' : '#B91C1C'}
        onClick={onNoseClick}
        className={onNoseClick ? 'cursor-pointer transition-all' : ''}
        style={{
          filter: noseGlowing ? 'drop-shadow(0 0 8px #EF4444)' : undefined,
        }}
      />
    </svg>
  );
}

export function ReindeerWidget() {
  const [noseGlowing, setNoseGlowing] = useState(true);
  const [treats, setTreats] = useState(0);
  const [quipIdx, setQuipIdx] = useState(0);
  const [wiggling, setWiggling] = useState(false);

  const triggerWiggle = () => {
    setWiggling(true);
    setTimeout(() => setWiggling(false), 450);
  };

  const handleNoseClick = () => {
    setNoseGlowing((v) => !v);
    setQuipIdx((i) => (i + 1) % REINDEER_QUIPS.length);
    triggerWiggle();
  };

  const handleFeed = () => {
    setTreats((t) => t + 1);
    setNoseGlowing(true);
    setQuipIdx((i) => (i + 1) % REINDEER_QUIPS.length);
    triggerWiggle();
  };

  return (
    <div className="mx-3 mt-4 rounded-xl border border-emerald-200/80 bg-gradient-to-b from-emerald-50/70 to-rose-50/40 p-3 space-y-2.5">
      <div className="flex items-center gap-2">
        <div className={wiggling ? 'animate-wiggle' : ''}>
          <ReindeerSvg noseGlowing={noseGlowing} onNoseClick={handleNoseClick} size={48} />
        </div>
        <div className="min-w-0">
          <div className="text-xs font-semibold text-slate-900 flex items-center gap-1">
            Dasher
            <span className="rounded bg-rose-100 px-1 py-0.5 text-[10px] font-medium text-rose-700">
              Helper
            </span>
          </div>
          <div className="text-[11px] text-slate-500">Tap nose or feed treat</div>
        </div>
      </div>

      <p className="rounded-lg border border-slate-200/80 bg-white/90 px-2.5 py-2 text-[11px] leading-snug text-slate-700">
        “{REINDEER_QUIPS[quipIdx]}”
      </p>

      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={handleFeed}
          className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-white px-2 py-1 text-[11px] font-medium text-emerald-800 hover:bg-emerald-50 cursor-pointer transition-colors"
        >
          🥕 Feed treat
        </button>
        <span className="text-[11px] font-medium text-slate-500 tabular-nums">
          {treats} fed
        </span>
      </div>
    </div>
  );
}

export function HolidayGiftWidget({ role }: { role: 'Member' | 'Donor' }) {
  const { state } = useLibrary();
  const navigate = useNavigate();
  const [pickIdx, setPickIdx] = useState<number | null>(null);

  const books = state.books;
  const picked = pickIdx !== null && books.length > 0 ? books[pickIdx % books.length] : null;

  const handleUnwrap = () => {
    if (books.length === 0) return;
    setPickIdx((prev) => (prev === null ? 0 : (prev + 1) % books.length));
  };

  return (
    <Card className="border-rose-200/80 bg-gradient-to-r from-rose-50/90 via-white to-emerald-50/90 p-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-rose-600 text-white shadow-xs">
            <Gift className="h-5 w-5" />
          </div>
          <div>
            <div className="flex items-center gap-1.5 text-sm font-semibold text-slate-900">
              <span>Holiday Book Surprise</span>
              <Sparkles className="h-3.5 w-3.5 text-amber-500" />
            </div>
            {picked ? (
              <p className="mt-0.5 text-xs text-slate-700">
                Today’s festive pick: <span className="font-semibold text-emerald-800">{picked.title}</span> by {picked.author} ({picked.availableCopies}/{picked.totalCopies} available)
              </p>
            ) : (
              <p className="mt-0.5 text-xs text-slate-600">
                Unwrap a surprise winter reading recommendation from the Liblib shelves!
              </p>
            )}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <Button size="sm" variant="primary" onClick={handleUnwrap}>
            {picked ? 'Pick another' : 'Unwrap gift'}
          </Button>
          {picked && role === 'Member' && (
            <Button
              size="sm"
              variant="secondary"
              onClick={() => navigate(`/member/catalog/${picked.id}`)}
            >
              View book
            </Button>
          )}
        </div>
      </div>
    </Card>
  );
}
