import React, { useState, useEffect, useCallback } from 'react';
import {
  View, Text, Image, ScrollView, TouchableOpacity,
  StyleSheet, ActivityIndicator, Linking, Dimensions,
} from 'react-native';
import { SafeAreaView, useSafeAreaInsets } from 'react-native-safe-area-context';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../utils/theme';
import { fetchDailyRecommendation } from '../utils/spotify';
import { useSpotifyPlayer } from '../hooks/useSpotifyPlayer';
import { useHistory } from '../hooks/useHistory';
import PlayerBar from '../components/PlayerBar';
import CalendarModal from '../components/CalendarModal';

const { width: W } = Dimensions.get('window');
const HERO_H = Math.round(W * 0.9);

export default function HomeScreen({ token, onDisconnect }) {
  const insets = useSafeAreaInsets();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [loadingMsg, setLoadingMsg] = useState('Buscando el artista del día...');
  const [error, setError] = useState('');
  const [offset, setOffset] = useState(0);
  const [calendarVisible, setCalendarVisible] = useState(false);

  const { isPlaying, progress, isLoading: audioLoading, loadTrack, unloadSound, togglePlay } = useSpotifyPlayer();
  const { history, saveDay, loadHistory } = useHistory();

  const load = useCallback(async (seedOffset) => {
    setLoading(true);
    setError('');
    await unloadSound();
    try {
      setLoadingMsg('Eligiendo género...');
      const result = await fetchDailyRecommendation(token, seedOffset);
      setLoadingMsg('Cargando audio...');
      await loadTrack(result.track?.preview_url || null);
      setData(result);
      // Save to history only when viewing today (offset 0)
      if (seedOffset === 0) {
        await saveDay(0, result);
      }
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }, [token, loadTrack, unloadSound, saveDay]);

  useEffect(() => {
    load(0);
    loadHistory();
    return () => { unloadSound(); };
  }, []);

  const handleRefresh = () => {
    const next = offset + 1;
    setOffset(next);
    load(next);
  };

  const handleOpenCalendar = () => {
    loadHistory();
    setCalendarVisible(true);
  };

  const handleSelectDay = useCallback(async (seedOffset, entry) => {
    setCalendarVisible(false);
    setOffset(seedOffset);
    load(seedOffset);
  }, [load]);

  const today = new Date().toLocaleDateString('es-ES', { day: 'numeric', month: 'long', year: 'numeric' });
  const artistImg = data?.artist?.images?.sort((a, b) => b.width - a.width)[0]?.url;
  const albumImg = data?.album?.images?.sort((a, b) => b.width - a.width)[0]?.url;
  const genres = data?.artist?.genres?.slice(0, 5) || (data?.genre ? [data.genre] : []);

  // Count how many days have been visited
  const visitedCount = Object.keys(history).length;

  return (
    <View style={styles.root}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: insets.bottom + 24 }}>

        {/* ── Hero ── */}
        <View style={{ height: HERO_H }}>
          {artistImg
            ? <Image source={{ uri: artistImg }} style={[StyleSheet.absoluteFill, { width: '100%', height: '100%' }]} resizeMode="cover" />
            : <View style={[StyleSheet.absoluteFill, styles.heroBg]}><VinylIcon spinning={isPlaying} /></View>
          }

          {/* Top bar */}
          <SafeAreaView style={styles.topBar} edges={['top']}>
            <View style={styles.topBarRow}>
              <View style={styles.logoBadge}>
                <Ionicons name="musical-notes" size={13} color="#000" />
                <Text style={styles.logoText}>DAILY GROOVE</Text>
              </View>
              <View style={styles.topBarRight}>
                {/* Calendar button with badge */}
                <TouchableOpacity style={styles.iconBtn} onPress={handleOpenCalendar}>
                  <Ionicons name="calendar-outline" size={18} color={colors.text} />
                  {visitedCount > 0 && (
                    <View style={styles.badge}>
                      <Text style={styles.badgeText}>{visitedCount}</Text>
                    </View>
                  )}
                </TouchableOpacity>
                <TouchableOpacity style={styles.iconBtn} onPress={onDisconnect}>
                  <Ionicons name="log-out-outline" size={18} color={colors.muted} />
                </TouchableOpacity>
              </View>
            </View>
          </SafeAreaView>

          {/* Gradient overlay */}
          <LinearGradient
            colors={['transparent', 'rgba(10,10,10,0.97)']}
            style={styles.heroGrad}
          >
            <View style={styles.datePill}>
              <Ionicons name="calendar-outline" size={11} color="#000" />
              <Text style={styles.datePillText}>{today}</Text>
            </View>
            <Text style={styles.artistName} numberOfLines={2}>
              {data?.artist?.name || '—'}
            </Text>
            <Text style={styles.genreLabel}>
              {genres[0] || data?.genre || '—'}
            </Text>
          </LinearGradient>
        </View>

        {/* ── Content ── */}
        <View style={styles.content}>

          {error ? (
            <View style={styles.errorBox}>
              <Ionicons name="alert-circle-outline" size={14} color={colors.error} />
              <Text style={styles.errorText}>{error}</Text>
            </View>
          ) : null}

          {loading ? (
            <View style={styles.loadingBox}>
              <ActivityIndicator color={colors.green} size="large" />
              <Text style={styles.loadingText}>{loadingMsg}</Text>
            </View>
          ) : (
            <>
              {/* Album */}
              <View>
                <Text style={styles.sectionLabel}>ÁLBUM DEL DÍA</Text>
                <View style={styles.albumCard}>
                  {albumImg
                    ? <Image source={{ uri: albumImg }} style={styles.albumThumb} />
                    : <View style={[styles.albumThumb, { backgroundColor: colors.surface2 }]} />
                  }
                  <View style={styles.albumInfo}>
                    <Text style={styles.albumBadge}>Álbum recomendado</Text>
                    <Text style={styles.albumTitle} numberOfLines={2}>{data?.album?.name || '—'}</Text>
                    <Text style={styles.albumYear}>{data?.album?.release_date?.slice(0, 4) || '—'}</Text>
                  </View>
                  <TouchableOpacity
                    style={styles.externalBtn}
                    onPress={() => { const u = data?.album?.external_urls?.spotify; if (u) Linking.openURL(u); }}
                  >
                    <Ionicons name="open-outline" size={16} color={colors.muted} />
                  </TouchableOpacity>
                </View>
              </View>

              {/* Player */}
              <PlayerBar
                track={data?.track?.name || '—'}
                artist={data?.artist?.name || '—'}
                isPlaying={isPlaying}
                progress={progress}
                isLoading={audioLoading}
                hasPreview={!!data?.track?.preview_url}
                onToggle={togglePlay}
              />

              {/* Genres */}
              {genres.length > 0 && (
                <View>
                  <Text style={styles.sectionLabel}>GÉNEROS</Text>
                  <View style={styles.tagsRow}>
                    {genres.map((g) => (
                      <View key={g} style={styles.tag}>
                        <Text style={styles.tagText}>{g}</Text>
                      </View>
                    ))}
                  </View>
                </View>
              )}
            </>
          )}

          {/* Refresh */}
          <View style={styles.refreshRow}>
            <Text style={styles.refreshNote}>Descubrimiento diario · aleatorio</Text>
            <TouchableOpacity style={styles.refreshBtn} onPress={handleRefresh} disabled={loading} activeOpacity={0.7}>
              <Ionicons name="refresh-outline" size={14} color={loading ? colors.muted : colors.green} />
              <Text style={[styles.refreshText, loading && { color: colors.muted }]}>Nuevo</Text>
            </TouchableOpacity>
          </View>

        </View>
      </ScrollView>

      {/* Calendar Modal */}
      <CalendarModal
        visible={calendarVisible}
        onClose={() => setCalendarVisible(false)}
        history={history}
        onSelectDay={handleSelectDay}
      />
    </View>
  );
}

function VinylIcon({ spinning }) {
  return (
    <View style={v.wrap}>
      <View style={v.disc}>
        {[120, 80, 48].map((s) => (
          <View key={s} style={[v.ring, { width: s, height: s, borderRadius: s / 2 }]} />
        ))}
        <View style={v.center} />
      </View>
    </View>
  );
}

const v = StyleSheet.create({
  wrap: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  disc: {
    width: 160, height: 160, borderRadius: 80,
    backgroundColor: '#181818', alignItems: 'center', justifyContent: 'center',
    borderWidth: 3, borderColor: '#2a2a2a',
  },
  ring: { position: 'absolute', borderWidth: 1, borderColor: '#2a2a2a' },
  center: { width: 32, height: 32, borderRadius: 16, backgroundColor: colors.green },
});

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  heroBg: { backgroundColor: '#0d1520', alignItems: 'center', justifyContent: 'center' },
  topBar: { position: 'absolute', top: 0, left: 0, right: 0, zIndex: 10 },
  topBarRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 16, paddingVertical: 10,
  },
  topBarRight: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  logoBadge: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    backgroundColor: colors.green, paddingHorizontal: 12, paddingVertical: 6, borderRadius: 50,
  },
  logoText: { fontFamily: 'DMSans_500Medium', fontSize: 11, color: '#000', letterSpacing: 1 },
  iconBtn: {
    padding: 8, backgroundColor: 'rgba(0,0,0,0.55)', borderRadius: 20,
  },
  badge: {
    position: 'absolute', top: 2, right: 2,
    width: 14, height: 14, borderRadius: 7,
    backgroundColor: colors.green, alignItems: 'center', justifyContent: 'center',
  },
  badgeText: { fontFamily: 'DMSans_500Medium', fontSize: 8, color: '#000' },
  heroGrad: {
    position: 'absolute', bottom: 0, left: 0, right: 0,
    paddingHorizontal: 18, paddingBottom: 18, paddingTop: 80,
  },
  datePill: {
    flexDirection: 'row', alignItems: 'center', gap: 5,
    alignSelf: 'flex-start', backgroundColor: colors.green,
    paddingHorizontal: 10, paddingVertical: 4, borderRadius: 50, marginBottom: 10,
  },
  datePillText: { fontFamily: 'DMSans_500Medium', fontSize: 10, color: '#000' },
  artistName: { fontFamily: 'BebasNeue_400Regular', fontSize: 46, color: '#fff', letterSpacing: 1, lineHeight: 48, marginBottom: 4 },
  genreLabel: { fontFamily: 'DMSans_400Regular', fontSize: 14, color: 'rgba(255,255,255,0.5)', textTransform: 'capitalize' },
  content: { padding: 16, gap: 14 },
  loadingBox: { alignItems: 'center', paddingVertical: 40, gap: 14 },
  loadingText: { fontFamily: 'DMSans_400Regular', fontSize: 13, color: colors.muted },
  errorBox: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 6,
    backgroundColor: colors.errorBg, borderWidth: 0.5, borderColor: colors.errorBorder,
    borderRadius: 8, padding: 12,
  },
  errorText: { fontFamily: 'DMSans_400Regular', fontSize: 12, color: colors.error, flex: 1, lineHeight: 18 },
  sectionLabel: { fontFamily: 'DMSans_500Medium', fontSize: 10, color: colors.muted, letterSpacing: 1, marginBottom: 8 },
  albumCard: {
    backgroundColor: colors.surface, borderRadius: 14, padding: 12,
    flexDirection: 'row', alignItems: 'center', gap: 12,
    borderWidth: 0.5, borderColor: colors.border,
  },
  albumThumb: { width: 68, height: 68, borderRadius: 8 },
  albumInfo: { flex: 1 },
  albumBadge: { fontFamily: 'DMSans_500Medium', fontSize: 10, color: colors.green, letterSpacing: 0.5, marginBottom: 4 },
  albumTitle: { fontFamily: 'DMSans_500Medium', fontSize: 15, color: colors.text },
  albumYear: { fontFamily: 'DMSans_400Regular', fontSize: 12, color: colors.muted, marginTop: 3 },
  externalBtn: {
    width: 36, height: 36, borderRadius: 18,
    backgroundColor: colors.surface2, alignItems: 'center', justifyContent: 'center',
    borderWidth: 0.5, borderColor: colors.border,
  },
  tagsRow: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  tag: {
    backgroundColor: colors.surface2, borderRadius: 50,
    paddingHorizontal: 12, paddingVertical: 6,
    borderWidth: 0.5, borderColor: colors.border,
  },
  tagText: { fontFamily: 'DMSans_400Regular', fontSize: 12, color: colors.muted, textTransform: 'capitalize' },
  refreshRow: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingTop: 10, borderTopWidth: 0.5, borderTopColor: colors.border,
  },
  refreshNote: { fontFamily: 'DMSans_400Regular', fontSize: 11, color: '#444' },
  refreshBtn: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    borderWidth: 0.5, borderColor: colors.border, borderRadius: 50,
    paddingHorizontal: 14, paddingVertical: 8,
  },
  refreshText: { fontFamily: 'DMSans_400Regular', fontSize: 12, color: colors.green },
});
