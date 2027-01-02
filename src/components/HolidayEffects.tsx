import { useEffect, useRef, useState } from 'react';
import { useLibrary } from '../context/AppContext';

// ---------- 1. HOVER / CURSOR FESTIVE TRAIL ----------

interface Sparkle {
  id: number;
  x: number;
  y: number;
  char: string;
  color: string;
}

const TRAIL_CHARS = ['❄', '✦', '✨', '⋆'];
const TRAIL_COLORS = ['#FDE68A', '#FFFFFF', '#FCA5A5', '#86EFAC'];

export function ChristmasCursorTrail() {
  const [sparkles, setSparkles] = useState<Sparkle[]>([]);
  const lastTime = useRef(0);
  const nextId = useRef(1);

  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      const now = performance.now();
      if (now - lastTime.current < 55) return;
      lastTime.current = now;

      const id = nextId.current++;
      const sparkle: Sparkle = {
        id,
        x: e.clientX,
        y: e.clientY,
        char: TRAIL_CHARS[id % TRAIL_CHARS.length],
        color: TRAIL_COLORS[id % TRAIL_COLORS.length],
      };

      setSparkles((prev) => [...prev.slice(-14), sparkle]);
      setTimeout(() => {
        setSparkles((prev) => prev.filter((s) => s.id !== id));
      }, 650);
    };

    window.addEventListener('mousemove', onMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMove);
  }, []);

  return (
    <div
      aria-hidden="true"
      className="no-print pointer-events-none fixed inset-0 z-50 overflow-hidden"
    >
      {sparkles.map((s) => (
        <span
          key={s.id}
          className="animate-trail-fade fixed select-none text-sm"
          style={{
            left: s.x + 6,
            top: s.y + 6,
            color: s.color,
            textShadow: `0 0 6px ${s.color}`,
          }}
        >
          {s.char}
        </span>
      ))}
    </div>
  );
}

// ---------- 2. OUTSOURCED YOUTUBE CHRISTMAS INSTRUMENTAL PLAYER ----------

const TRACKS = [
  {
    id: 'jingle-bells',
    label: 'Jingle Bells (Instrumental)',
    videoId: '1WZ0_6cuG-8',
    start: 2,
  },
  {
    id: 'silent-night',
    label: 'Silent Night (Instrumental)',
    videoId: 'IJsy77j56gA',
    start: 2,
  },
  {
    id: 'we-wish-you',
    label: 'We Wish You a Merry Christmas (Instrumental)',
    videoId: '8vdXR_igALU',
    start: 2,
  },
  {
    id: 'deck-the-halls',
    label: 'Deck the Halls (Instrumental)',
    videoId: 'Sy4JN7OlBh0',
    start: 2,
  },
  {
    id: 'alex-crichton',
    label: 'Merry Christmas, I Miss You — Alex Crichton',
    videoId: '6HGUD_oI3w4',
    start: 3,
  },
];

export function PersistentMusicPlayer() {
  const { musicPlaying, musicTrackId, setMusicTrackId, musicVolume } = useLibrary();
  const iframeRef = useRef<HTMLIFrameElement | null>(null);
  const currentTrack = TRACKS.find((t) => t.id === musicTrackId) || TRACKS[0];

  const sendCommand = (func: string, args: unknown[] = []) => {
    iframeRef.current?.contentWindow?.postMessage(
      JSON.stringify({ event: 'command', func, args }),
      '*'
    );
  };

  useEffect(() => {
    sendCommand(musicPlaying ? 'playVideo' : 'pauseVideo');
  }, [musicPlaying]);

  useEffect(() => {
    const sendVol = () => sendCommand('setVolume', [musicVolume]);
    sendVol();
    const t = window.setTimeout(sendVol, 800);
    return () => window.clearTimeout(t);
  }, [musicVolume, musicTrackId]);

  useEffect(() => {
    if (!musicPlaying) return;
    const unlock = () => {
      sendCommand('playVideo');
      sendCommand('setVolume', [musicVolume]);
    };
    window.addEventListener('pointerdown', unlock, { once: true });
    return () => window.removeEventListener('pointerdown', unlock);
  }, [musicPlaying, musicVolume]);

  // Listen for YouTube player state === 0 (ended) and shuffle to a different track
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (typeof e.data !== 'string') return;
      try {
        const msg = JSON.parse(e.data);
        if (msg.event === 'onStateChange' && msg.info === 0) {
          const others = TRACKS.filter((t) => t.id !== musicTrackId);
          const next = others[Math.floor(Math.random() * others.length)] || TRACKS[0];
          setMusicTrackId(next.id);
        }
      } catch {
        // ignore non-JSON messages
      }
    };
    window.addEventListener('message', onMessage);
    return () => window.removeEventListener('message', onMessage);
  }, [musicTrackId, setMusicTrackId]);

  const registerListener = () => {
    iframeRef.current?.contentWindow?.postMessage(
      JSON.stringify({ event: 'listening' }),
      '*'
    );
  };

  return (
    <iframe
      ref={iframeRef}
      key={currentTrack.videoId}
      onLoad={registerListener}
      src={`https://www.youtube.com/embed/${currentTrack.videoId}?enablejsapi=1&autoplay=1&start=${currentTrack.start}`}
      title={currentTrack.label}
      allow="autoplay; encrypted-media"
      className="pointer-events-none fixed -bottom-10 -right-10 h-1 w-1 opacity-0"
    />
  );
}

export function HolidayMusicButton() {
  const {
    musicPlaying: playing,
    setMusicPlaying: setPlaying,
    musicTrackId: trackId,
    setMusicTrackId: setTrackId,
    musicVolume: volume,
    setMusicVolume: setVolume,
  } = useLibrary();

  const currentTrack = TRACKS.find((t) => t.id === trackId) || TRACKS[0];

  return (
    <div className="inline-flex items-center gap-1.5">
      <button
        type="button"
        onClick={() => setPlaying((p) => !p)}
        title={playing ? `Pause ${currentTrack.label}` : `Play ${currentTrack.label}`}
        className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium transition-colors cursor-pointer ${
          playing
            ? 'border-rose-300/50 bg-rose-500/30 text-white hover:bg-rose-500/40'
            : 'border-white/20 bg-white/10 text-emerald-100 hover:bg-white/20'
        }`}
      >
        <span className="hidden sm:inline">{playing ? 'Pause' : 'Music'}</span>
      </button>

      <select
        aria-label="Choose Christmas instrumental"
        value={trackId}
        onChange={(e) => setTrackId(e.target.value)}
        className="h-8 max-w-44 rounded-lg border border-white/20 bg-emerald-950/80 px-2 text-xs text-white focus:outline-none focus:border-amber-300 cursor-pointer"
      >
        {TRACKS.map((t) => (
          <option key={t.id} value={t.id} className="bg-emerald-950 text-white">
            {t.label}
          </option>
        ))}
      </select>

      <div className="inline-flex items-center gap-1 rounded-lg border border-white/20 bg-white/10 px-2 h-8">
        <span className="text-[11px] text-emerald-100 shrink-0">Vol</span>
        <input
          type="range"
          min={0}
          max={100}
          step={5}
          value={volume}
          onChange={(e) => setVolume(Number(e.target.value))}
          aria-label="Music volume"
          className="w-16 accent-amber-300 cursor-pointer"
        />
      </div>
    </div>
  );
}

export function GooeyMediaWidget() {
  const [open, setOpen] = useState(false);
  const { snowEnabled, toggleSnow, lightsMode, cycleLights } = useLibrary();

  return (
    <div className="no-print fixed right-6 bottom-6 z-50 flex flex-col items-end gap-3">
      <div
        className={`flex flex-col gap-2.5 rounded-2xl border p-3.5 shadow-2xl transition-all duration-300 origin-bottom-right ${
          open
            ? 'opacity-100 scale-100 translate-y-0 pointer-events-auto'
            : 'opacity-0 scale-75 translate-y-3 pointer-events-none'
        }`}
        style={{ background: 'var(--bg-surface)', borderColor: 'var(--border-color)' }}
      >
        <HolidayMusicButton />
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={toggleSnow}
            className="px-2.5 py-1.5 rounded-lg text-sm font-medium text-[#a3a3a3] hover:text-white hover:bg-white/10 text-left cursor-pointer"
          >
            {snowEnabled ? 'Snow: On' : 'Snow: Off'}
          </button>
          <button
            type="button"
            onClick={cycleLights}
            className="px-2.5 py-1.5 rounded-lg text-sm font-medium text-[#a3a3a3] hover:text-white hover:bg-white/10 text-left cursor-pointer"
          >
            Lights: {lightsMode}
          </button>
        </div>
      </div>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label="Toggle music and snow controls"
        aria-expanded={open}
        className={`w-[52px] h-[52px] rounded-full border border-white/15 text-white text-2xl font-semibold flex items-center justify-center cursor-pointer shadow-lg transition-transform duration-300 ${
          open ? 'rotate-45' : 'hover:scale-105'
        }`}
        style={{ background: 'var(--accent-green)' }}
      >
        +
      </button>
    </div>
  );
}
