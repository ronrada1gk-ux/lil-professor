import { useAudioPlayer } from 'expo-audio';
import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';

const song = require('../../assets/verity-theme.mp3');
const MusicContext = createContext<{
  muted: boolean;
  toggleMute: () => void;
  startMusic: () => void;
  stopMusic: () => void;
} | null>(null);

export function RoundMusicProvider({ children }: { children: ReactNode }) {
  const player = useAudioPlayer(song);
  const [muted, setMuted] = useState(false);

  function toggleMute() {
    // Expo Audio exposes mute as a writable property on its native player.
    // eslint-disable-next-line react-hooks/immutability
    player.muted = !muted;
    setMuted(!muted);
  }

  const startMusic = useCallback(() => {
    void player.seekTo(0).catch(() => {});
    player.play();
  }, [player]);

  const stopMusic = useCallback(() => player.pause(), [player]);

  return <MusicContext.Provider value={{ muted, toggleMute, startMusic, stopMusic }}>{children}</MusicContext.Provider>;
}

export function useRoundMusic() {
  const context = useContext(MusicContext);
  if (!context) throw new Error('RoundMusicProvider is missing.');
  return context;
}
