import { useState, useCallback } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY_PREFIX = 'dg_history_';

function dateKey(offsetFromToday = 0) {
  const d = new Date();
  d.setDate(d.getDate() - offsetFromToday);
  return d.toISOString().slice(0, 10); // YYYY-MM-DD
}

export function useHistory() {
  const [history, setHistory] = useState({});

  const saveDay = useCallback(async (seedOffset, data) => {
    const key = dateKey(0); // always saves for today when offset=0
    const entry = {
      date: key,
      artistName: data.artist?.name,
      artistImg: data.artist?.images?.sort((a, b) => b.width - a.width)[0]?.url,
      albumName: data.album?.name,
      albumImg: data.album?.images?.sort((a, b) => b.width - a.width)[0]?.url,
      albumYear: data.album?.release_date?.slice(0, 4),
      trackName: data.track?.name,
      genre: data.genre,
      seedOffset,
    };
    try {
      await AsyncStorage.setItem(KEY_PREFIX + key, JSON.stringify(entry));
      setHistory(prev => ({ ...prev, [key]: entry }));
    } catch (_) {}
  }, []);

  const loadHistory = useCallback(async () => {
    try {
      const keys = [];
      for (let i = 0; i < 30; i++) keys.push(KEY_PREFIX + dateKey(i));
      const pairs = await AsyncStorage.multiGet(keys);
      const result = {};
      pairs.forEach(([, val]) => {
        if (val) {
          const entry = JSON.parse(val);
          result[entry.date] = entry;
        }
      });
      setHistory(result);
      return result;
    } catch (_) {
      return {};
    }
  }, []);

  return { history, saveDay, loadHistory };
}
