import React, { createContext, useContext, useEffect, useState } from 'react';
import * as libraryService from '../services/libraryService';
import { AppState } from '../services/libraryService';
import { fetchDbUsers } from '../services/apiClient';
import { UserAccount } from '../types';

export type LightsMode = 'twinkle' | 'steady' | 'off';

interface LibraryContextValue {
  state: AppState;
  currentUser: UserAccount | null;
  service: typeof libraryService;
  snowEnabled: boolean;
  toggleSnow: () => void;
  lightsMode: LightsMode;
  cycleLights: () => void;
  musicPlaying: boolean;
  setMusicPlaying: React.Dispatch<React.SetStateAction<boolean>>;
  musicTrackId: string;
  setMusicTrackId: React.Dispatch<React.SetStateAction<string>>;
  musicVolume: number;
  setMusicVolume: React.Dispatch<React.SetStateAction<number>>;
}

const LibraryContext = createContext<LibraryContextValue | null>(null);

export function LibraryProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<AppState>(() => libraryService.getState());
  const [snowEnabled, setSnowEnabled] = useState(true);
  const [lightsMode, setLightsMode] = useState<LightsMode>('twinkle');
  const INITIAL_TRACKS = ['jingle-bells', 'silent-night', 'we-wish-you', 'deck-the-halls', 'alex-crichton'];
  const [musicPlaying, setMusicPlaying] = useState(true);
  const [musicTrackId, setMusicTrackId] = useState(
    () => INITIAL_TRACKS[Math.floor(Math.random() * INITIAL_TRACKS.length)]
  );
  const [musicVolume, setMusicVolume] = useState(45);

  useEffect(() => {
    const unsub = libraryService.subscribe(() => {
      setState(libraryService.getState());
    });
    fetchDbUsers()
      .then((users) => libraryService.hydrateUsersFromDb(users))
      .catch(() => {
        // Backend API optional; falls back cleanly when offline
      });
    return unsub;
  }, []);

  const currentUser =
    state.currentUserId ? state.users.find((u) => u.id === state.currentUserId) || null : null;

  const toggleSnow = () => setSnowEnabled((v) => !v);
  const cycleLights = () =>
    setLightsMode((m) => (m === 'twinkle' ? 'steady' : m === 'steady' ? 'off' : 'twinkle'));

  return (
    <LibraryContext.Provider
      value={{
        state,
        currentUser,
        service: libraryService,
        snowEnabled,
        toggleSnow,
        lightsMode,
        cycleLights,
        musicPlaying,
        setMusicPlaying,
        musicTrackId,
        setMusicTrackId,
        musicVolume,
        setMusicVolume,
      }}
    >
      {children}
    </LibraryContext.Provider>
  );
}

export function useLibrary() {
  const ctx = useContext(LibraryContext);
  if (!ctx) throw new Error('useLibrary must be used within LibraryProvider');
  return ctx;
}
