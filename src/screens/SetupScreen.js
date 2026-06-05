import React, { useState } from 'react';
import { Image } from 'react-native';
import {
  View, Text, TextInput, TouchableOpacity, StyleSheet,
  KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator, Linking,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { colors } from '../utils/theme';
import { getAccessToken } from '../utils/spotify';

export default function SetupScreen({ onConnected }) {
  const [clientId, setClientId] = useState('');
  const [clientSecret, setClientSecret] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [showSecret, setShowSecret] = useState(false);

  const handleConnect = async () => {
    if (!clientId.trim() || !clientSecret.trim()) {
      setError('Introduce el Client ID y el Client Secret.');
      return;
    }
    setError('');
    setLoading(true);
    try {
      const token = await getAccessToken(clientId.trim(), clientSecret.trim());
      onConnected(token);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={{ flex: 1 }}>
        <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">

          {/* Logo */}
          {/* Logo */}
<Image
  source={require('../assets/logo.png')}
  style={{ width: 140, height: 140, borderRadius: 24 }}
  resizeMode="contain"
/>

          <Text style={styles.subtitle}>
            Un artista y un álbum diferente cada día, con fragmento de audio incluido.
          </Text>

          {/* Card */}
          <View style={styles.card}>
            <Text style={styles.cardHeading}>CREDENCIALES SPOTIFY</Text>

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Client ID</Text>
              <TextInput
                style={styles.input}
                value={clientId}
                onChangeText={setClientId}
                placeholder="Pega tu Client ID aquí"
                placeholderTextColor={colors.muted}
                autoCapitalize="none"
                autoCorrect={false}
              />
            </View>

            <View style={styles.fieldGroup}>
              <Text style={styles.label}>Client Secret</Text>
              <View style={styles.inputRow}>
                <TextInput
                  style={[styles.input, { flex: 1 }]}
                  value={clientSecret}
                  onChangeText={setClientSecret}
                  placeholder="Pega tu Client Secret aquí"
                  placeholderTextColor={colors.muted}
                  secureTextEntry={!showSecret}
                  autoCapitalize="none"
                  autoCorrect={false}
                />
                <TouchableOpacity onPress={() => setShowSecret(!showSecret)} style={styles.eyeBtn}>
                  <Ionicons name={showSecret ? 'eye-off-outline' : 'eye-outline'} size={18} color={colors.muted} />
                </TouchableOpacity>
              </View>
            </View>

            {error ? (
              <View style={styles.errorBanner}>
                <Ionicons name="alert-circle-outline" size={14} color={colors.error} />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            ) : null}

            <TouchableOpacity
              style={[styles.btnPrimary, loading && styles.btnDisabled]}
              onPress={handleConnect}
              disabled={loading}
              activeOpacity={0.8}
            >
              {loading
                ? <ActivityIndicator color="#000" size="small" />
                : <Text style={styles.btnText}>Conectar y descubrir</Text>
              }
            </TouchableOpacity>
          </View>

          <Text style={styles.hint}>
            Crea una app en{' '}
            <Text style={styles.hintLink} onPress={() => Linking.openURL('https://developer.spotify.com/dashboard')}>
              developer.spotify.com
            </Text>
            {'\n'}y añade{' '}
            <Text style={styles.hintCode}>http://localhost</Text>
            {' '}como Redirect URI.
          </Text>

        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1, backgroundColor: colors.bg },
  container: { flexGrow: 1, alignItems: 'center', justifyContent: 'center', padding: 24, gap: 20 },
  logoRow: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  logoDot: {
    width: 44, height: 44, borderRadius: 22,
    backgroundColor: colors.green, alignItems: 'center', justifyContent: 'center',
  },
  appTitle: { fontFamily: 'BebasNeue_400Regular', fontSize: 36, color: colors.text, letterSpacing: 3 },
  subtitle: { fontFamily: 'DMSans_400Regular', fontSize: 14, color: colors.muted, textAlign: 'center', lineHeight: 22, maxWidth: 280 },
  card: {
    backgroundColor: colors.surface, borderRadius: 16, padding: 20,
    width: '100%', gap: 14, borderWidth: 0.5, borderColor: colors.border,
  },
  cardHeading: { fontFamily: 'DMSans_500Medium', fontSize: 11, color: colors.muted, letterSpacing: 1.2 },
  fieldGroup: { gap: 6 },
  label: { fontFamily: 'DMSans_400Regular', fontSize: 12, color: colors.muted },
  input: {
    backgroundColor: colors.surface2, borderWidth: 0.5, borderColor: colors.border,
    borderRadius: 10, paddingHorizontal: 14, paddingVertical: 12,
    color: colors.text, fontFamily: 'DMSans_400Regular', fontSize: 14,
  },
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  eyeBtn: {
    padding: 10, backgroundColor: colors.surface2,
    borderRadius: 10, borderWidth: 0.5, borderColor: colors.border,
  },
  errorBanner: {
    flexDirection: 'row', alignItems: 'flex-start', gap: 6,
    backgroundColor: colors.errorBg, borderWidth: 0.5, borderColor: colors.errorBorder,
    borderRadius: 8, padding: 10,
  },
  errorText: { fontFamily: 'DMSans_400Regular', fontSize: 12, color: colors.error, flex: 1, lineHeight: 18 },
  btnPrimary: { backgroundColor: colors.green, borderRadius: 50, paddingVertical: 14, alignItems: 'center' },
  btnDisabled: { backgroundColor: '#333' },
  btnText: { fontFamily: 'DMSans_500Medium', fontSize: 15, color: '#000' },
  hint: { fontFamily: 'DMSans_400Regular', fontSize: 12, color: '#555', textAlign: 'center', lineHeight: 20 },
  hintLink: { color: colors.green },
  hintCode: { color: '#777', fontFamily: 'DMSans_500Medium' },
});