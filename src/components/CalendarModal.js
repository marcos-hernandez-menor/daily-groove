import React, { useEffect } from 'react';
import {
  View, Text, Modal, ScrollView, TouchableOpacity,
  Image, StyleSheet, Platform,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../utils/theme';

const DAYS_ES = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
const MONTHS_ES = ['Ene', 'Feb', 'Mar', 'Abr', 'May', 'Jun', 'Jul', 'Ago', 'Sep', 'Oct', 'Nov', 'Dic'];

function formatDate(dateStr) {
  const [y, m, d] = dateStr.split('-').map(Number);
  const date = new Date(y, m - 1, d);
  return `${DAYS_ES[date.getDay()]} ${d} ${MONTHS_ES[m - 1]}`;
}

function isToday(dateStr) {
  return dateStr === new Date().toISOString().slice(0, 10);
}

function getDays() {
  const days = [];
  for (let i = 0; i < 30; i++) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    days.push(d.toISOString().slice(0, 10));
  }
  return days;
}

export default function CalendarModal({ visible, onClose, history, onSelectDay }) {
  const days = getDays();

  useEffect(() => {
    // nothing — history is loaded by parent
  }, [visible]);

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={styles.root}>
        <SafeAreaView edges={['top']} style={styles.header}>
          <Text style={styles.title}>Historial</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeBtn}>
            <Ionicons name="close" size={20} color={colors.muted} />
          </TouchableOpacity>
        </SafeAreaView>

        <ScrollView
          contentContainerStyle={styles.list}
          showsVerticalScrollIndicator={false}
        >
          {days.map((dateStr, i) => {
            const entry = history[dateStr];
            const today = isToday(dateStr);
            const isFuture = false; // getDays only goes back

            return (
              <TouchableOpacity
                key={dateStr}
                style={[styles.row, today && styles.rowToday]}
                onPress={() => entry && onSelectDay(entry.seedOffset ?? 0, entry)}
                activeOpacity={entry ? 0.7 : 1}
                disabled={!entry}
              >
                {/* Date */}
                <View style={styles.dateSide}>
                  {today && (
                    <View style={styles.todayDot} />
                  )}
                  <Text style={[styles.dateText, today && styles.dateTextToday]}>
                    {formatDate(dateStr)}
                  </Text>
                </View>

                {/* Entry */}
                {entry ? (
                  <View style={styles.entryRow}>
                    {entry.albumImg ? (
                      <Image source={{ uri: entry.albumImg }} style={styles.thumb} />
                    ) : (
                      <View style={[styles.thumb, styles.thumbEmpty]}>
                        <Ionicons name="musical-note" size={14} color={colors.muted} />
                      </View>
                    )}
                    <View style={styles.entryInfo}>
                      <Text style={styles.entryArtist} numberOfLines={1}>{entry.artistName}</Text>
                      <Text style={styles.entryAlbum} numberOfLines={1}>{entry.albumName}</Text>
                      <View style={styles.genreTag}>
                        <Text style={styles.genreText}>{entry.genre}</Text>
                      </View>
                    </View>
                    <Ionicons name="chevron-forward" size={14} color={colors.muted} />
                  </View>
                ) : (
                  <View style={styles.emptyEntry}>
                    <Text style={styles.emptyText}>
                      {i === 0 ? 'Aún no visitado hoy' : 'Sin datos'}
                    </Text>
                  </View>
                )}
              </TouchableOpacity>
            );
          })}

          <Text style={styles.footer}>Últimos 30 días · guardado localmente</Text>
        </ScrollView>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.bg },
  header: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
    paddingHorizontal: 20, paddingBottom: 12,
    borderBottomWidth: 0.5, borderBottomColor: colors.border,
  },
  title: { fontFamily: 'BebasNeue_400Regular', fontSize: 28, color: colors.text, letterSpacing: 1 },
  closeBtn: {
    width: 34, height: 34, borderRadius: 17,
    backgroundColor: colors.surface2, alignItems: 'center', justifyContent: 'center',
    borderWidth: 0.5, borderColor: colors.border,
  },
  list: { padding: 16, gap: 10, paddingBottom: 40 },

  row: {
    backgroundColor: colors.surface,
    borderRadius: 14, padding: 12,
    borderWidth: 0.5, borderColor: colors.border,
    gap: 8,
  },
  rowToday: {
    borderColor: colors.green,
    borderWidth: 1,
  },
  dateSide: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
  },
  todayDot: {
    width: 6, height: 6, borderRadius: 3, backgroundColor: colors.green,
  },
  dateText: {
    fontFamily: 'DMSans_500Medium', fontSize: 11,
    color: colors.muted, letterSpacing: 0.5, textTransform: 'uppercase',
  },
  dateTextToday: { color: colors.green },

  entryRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  thumb: { width: 48, height: 48, borderRadius: 8 },
  thumbEmpty: {
    backgroundColor: colors.surface2,
    alignItems: 'center', justifyContent: 'center',
    borderWidth: 0.5, borderColor: colors.border,
  },
  entryInfo: { flex: 1 },
  entryArtist: { fontFamily: 'DMSans_500Medium', fontSize: 14, color: colors.text },
  entryAlbum: { fontFamily: 'DMSans_400Regular', fontSize: 12, color: colors.muted, marginTop: 2 },
  genreTag: {
    alignSelf: 'flex-start', marginTop: 5,
    backgroundColor: colors.surface2, borderRadius: 50,
    paddingHorizontal: 8, paddingVertical: 3,
    borderWidth: 0.5, borderColor: colors.border,
  },
  genreText: { fontFamily: 'DMSans_400Regular', fontSize: 10, color: colors.muted, textTransform: 'capitalize' },

  emptyEntry: { paddingVertical: 4 },
  emptyText: { fontFamily: 'DMSans_400Regular', fontSize: 12, color: '#333', fontStyle: 'italic' },

  footer: {
    fontFamily: 'DMSans_400Regular', fontSize: 11, color: '#333',
    textAlign: 'center', marginTop: 8,
  },
});
