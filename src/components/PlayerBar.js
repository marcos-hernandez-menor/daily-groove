import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../utils/theme';

export default function PlayerBar({ track, artist, isPlaying, progress, isLoading, hasPreview, onToggle }) {
  return (
    <View style={styles.container}>
      <Text style={styles.label}>FRAGMENTO DEL DÍA</Text>
      <View style={styles.row}>
        <TouchableOpacity
          style={[styles.playBtn, !hasPreview && styles.playBtnOff]}
          onPress={onToggle}
          disabled={!hasPreview || isLoading}
          activeOpacity={0.8}
        >
          {isLoading ? (
            <ActivityIndicator color="#000" size="small" />
          ) : (
            <Ionicons name={isPlaying ? 'pause' : 'play'} size={22} color={hasPreview ? '#000' : '#555'} />
          )}
        </TouchableOpacity>
        <View style={styles.info}>
          <Text style={styles.trackName} numberOfLines={1}>{track}</Text>
          <Text style={styles.artistName} numberOfLines={1}>{artist}</Text>
          {!hasPreview && <Text style={styles.noPreview}>Vista previa no disponible</Text>}
        </View>
      </View>
      <View style={styles.progressBg}>
        <View style={[styles.progressFill, { width: `${Math.round(progress * 100)}%` }]} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.surface,
    borderRadius: 14,
    padding: 14,
    borderWidth: 0.5,
    borderColor: colors.border,
    gap: 10,
  },
  label: { fontFamily: 'DMSans_500Medium', fontSize: 10, color: colors.muted, letterSpacing: 1 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  playBtn: {
    width: 48, height: 48, borderRadius: 24,
    backgroundColor: colors.green,
    alignItems: 'center', justifyContent: 'center',
  },
  playBtnOff: { backgroundColor: colors.surface2 },
  info: { flex: 1 },
  trackName: { fontFamily: 'DMSans_500Medium', fontSize: 14, color: colors.text },
  artistName: { fontFamily: 'DMSans_400Regular', fontSize: 12, color: colors.muted, marginTop: 2 },
  noPreview: { fontFamily: 'DMSans_400Regular', fontSize: 11, color: '#555', fontStyle: 'italic', marginTop: 3 },
  progressBg: { height: 3, backgroundColor: colors.surface2, borderRadius: 2, overflow: 'hidden' },
  progressFill: { height: '100%', backgroundColor: colors.green, borderRadius: 2 },
});