import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import musicSrc from '../assets/game-music.mp3';

const MUSIC_SRC = musicSrc;

export type GameMusicHandle = {
  play: () => void;
};

type GameMusicProps = {
  muted: boolean;
};

/** Looped background music. Call `play()` after a pointer tap if the browser blocked autoplay. */
export const GameMusic = forwardRef<GameMusicHandle, GameMusicProps>(function GameMusic({ muted }, ref) {
  const audioRef = useRef<HTMLAudioElement>(null);

  useImperativeHandle(
    ref,
    () => ({
      play: () => {
        const audio = audioRef.current;
        if (!audio || muted) return;
        void audio.play().catch(() => {});
      },
    }),
    [muted],
  );

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.loop = true;
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.muted = muted;
    if (!muted) {
      void audio.play().catch(() => {});
    }
  }, [muted]);

  return <audio ref={audioRef} src={MUSIC_SRC} preload="auto" />;
});
