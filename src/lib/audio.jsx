import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";

// The original uploaded track — file name must stay exactly as uploaded.
export const MUSIC_FILE_NAME = "lawnatiq_background.wav";
export const MUSIC_SRC =
  "https://media.base44.com/files/public/user_6b14a5928ea6b63e730c2e6f/c1ca7f615f1fb7e41297cc20a3d20cd6_lawnatiq_background.wav";

const STORAGE_KEY = "lawnatq_audio";
const DEFAULTS = { volume: 0.5, muted: false, timerMinutes: 0 };

const AudioContext = createContext(null);

export function AudioProvider({ children }) {
  const audioRef = useRef(null);
  const timerRef = useRef(null);
  const [playing, setPlaying] = useState(false);
  const [volume, setVolume] = useState(DEFAULTS.volume);
  const [muted, setMuted] = useState(DEFAULTS.muted);
  const [timerMinutes, setTimerMinutes] = useState(DEFAULTS.timerMinutes);

  useEffect(() => {
    try {
      const stored = JSON.parse(window.localStorage.getItem(STORAGE_KEY) || "{}");
      if (typeof stored.volume === "number") setVolume(stored.volume);
      if (typeof stored.muted === "boolean") setMuted(stored.muted);
      if (typeof stored.timerMinutes === "number") setTimerMinutes(stored.timerMinutes);
    } catch {
      // ignore malformed preferences
    }
  }, []);

  useEffect(() => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify({ volume, muted, timerMinutes }));
  }, [volume, muted, timerMinutes]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = volume;
    audio.muted = muted;
  }, [volume, muted]);

  const clearTimer = useCallback(() => {
    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }
  }, []);

  const pause = useCallback(() => {
    audioRef.current?.pause();
    clearTimer();
    setPlaying(false);
  }, [clearTimer]);

  const play = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = volume;
    audio.muted = muted;
    audio.play().then(() => {
      setPlaying(true);
      clearTimer();
      if (timerMinutes > 0) {
        timerRef.current = window.setTimeout(() => {
          audio.pause();
          setPlaying(false);
        }, timerMinutes * 60 * 1000);
      }
    }).catch(() => setPlaying(false));
  }, [volume, muted, timerMinutes, clearTimer]);

  const toggle = useCallback(() => {
    if (playing) pause();
    else play();
  }, [playing, pause, play]);

  const stop = useCallback(() => {
    const audio = audioRef.current;
    if (audio) audio.currentTime = 0;
    pause();
  }, [pause]);

  useEffect(() => () => clearTimer(), [clearTimer]);

  const value = useMemo(
    () => ({ playing, volume, muted, timerMinutes, play, pause, toggle, stop, setVolume, setMuted, setTimerMinutes }),
    [playing, volume, muted, timerMinutes, play, pause, toggle, stop],
  );

  return (
    <AudioContext.Provider value={value}>
      {children}
      <audio ref={audioRef} src={MUSIC_SRC} loop preload="none" aria-label={MUSIC_FILE_NAME} />
    </AudioContext.Provider>
  );
}

export function useAudio() {
  const ctx = useContext(AudioContext);
  if (!ctx) throw new Error("useAudio must be used inside AudioProvider");
  return ctx;
}