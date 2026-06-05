import { useState, useEffect, useRef, useCallback } from 'react';
import { Audio } from 'expo-av';

export function useSpotifyPlayer() {
  const soundRef = useRef(null);
  const [isPlaying, setIsPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    Audio.setAudioModeAsync({ playsInSilentModeIOS: true });
    return () => {
      if (soundRef.current) {
        soundRef.current.stopAsync().catch(() => {});
        soundRef.current.unloadAsync().catch(() => {});
      }
    };
  }, []);

  const unloadSound = async () => {
    if (soundRef.current) {
      try {
        await soundRef.current.stopAsync();
        await soundRef.current.unloadAsync();
      } catch (_) {}
      soundRef.current = null;
    }
    setIsPlaying(false);
    setProgress(0);
  };

  const loadTrack = useCallback(async (previewUrl) => {
    await unloadSound();
    if (!previewUrl) return;
    setIsLoading(true);
    try {
      const { sound } = await Audio.Sound.createAsync(
        { uri: previewUrl },
        { shouldPlay: false },
        (status) => {
          if (!status.isLoaded) return;
          setIsPlaying(status.isPlaying);
          if (status.durationMillis) {
            setProgress(status.positionMillis / status.durationMillis);
          }
          if (status.didJustFinish) {
            setIsPlaying(false);
            setProgress(1);
          }
        }
      );
      soundRef.current = sound;
    } catch (e) {
      console.warn('Audio load error:', e);
    } finally {
      setIsLoading(false);
    }
  }, []);

  const togglePlay = useCallback(async () => {
    if (!soundRef.current) return;
    if (isPlaying) {
      await soundRef.current.pauseAsync();
    } else {
      if (progress >= 0.99) await soundRef.current.setPositionAsync(0);
      await soundRef.current.playAsync();
    }
  }, [isPlaying, progress]);

  return { isPlaying, progress, isLoading, loadTrack, unloadSound, togglePlay };
}