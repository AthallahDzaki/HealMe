import React, { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { colors, fontType } from '../../themes';
import { supabase } from '../services/supabaseClient';

export default function LoginScreen({ navigation }) {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const onLoginPress = async () => {
    const email = identifier.trim();
    if (!email || !password) {
      setMessage('Email dan kata sandi wajib diisi.');
      return;
    }

    setIsLoading(true);
    setMessage('');
    const { error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      setMessage('Login gagal. Periksa email dan kata sandi.');
    } else {
      setMessage('Login berhasil.');
    }

    setIsLoading(false);
  };

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text style={styles.badge}>HEALME ACCESS</Text>
        <Text style={styles.title}>Masuk ke Akun</Text>
        <Text style={styles.subtitle}>Silakan isi email atau nama pengguna untuk melanjutkan.</Text>

        <View style={styles.formCard}>
          <Text style={styles.fieldLabel}>Email</Text>
          <TextInput
            style={styles.fieldInput}
            placeholder="contoh@email.com"
            value={identifier}
            onChangeText={setIdentifier}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />

          <Text style={styles.fieldLabel}>Kata Sandi</Text>
          <TextInput
            style={styles.fieldInput}
            placeholder="Masukkan kata sandi"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
          />

          <TouchableOpacity
            style={[styles.actionButton, isLoading && styles.disabledButton]}
            activeOpacity={0.9}
            onPress={onLoginPress}
            disabled={isLoading}
          >
            <Text style={styles.actionText}>{isLoading ? 'Memproses...' : 'Login'}</Text>
          </TouchableOpacity>

          {!!message && <Text style={styles.helperText}>{message}</Text>}
        </View>

        <View style={styles.linkRow}>
          <Text style={styles.linkHint}>Belum punya akun?</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Register')}>
            <Text style={styles.linkText}>Buat akun baru</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  container: {
    paddingHorizontal: 16,
    paddingTop: 56,
    paddingBottom: 32,
  },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: '#E5F4F1',
    color: colors.primary,
    fontSize: 11,
    fontFamily: fontType.medium,
    letterSpacing: 0.4,
  },
  title: {
    marginTop: 10,
    fontFamily: fontType.bold,
    fontSize: 24,
    color: colors.text,
  },
  subtitle: {
    marginTop: 6,
    fontFamily: fontType.regular,
    fontSize: 14,
    color: colors.subtext,
    lineHeight: 20,
  },
  formCard: {
    marginTop: 20,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 18,
    padding: 16,
  },
  fieldLabel: {
    marginTop: 12,
    marginBottom: 6,
    fontFamily: fontType.medium,
    fontSize: 13,
    color: colors.text,
  },
  fieldInput: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    fontFamily: fontType.regular,
    fontSize: 14,
    color: colors.text,
    backgroundColor: '#FFFFFF',
  },
  actionButton: {
    marginTop: 18,
    backgroundColor: colors.primary,
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
  },
  actionText: {
    fontFamily: fontType.bold,
    fontSize: 14,
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
  disabledButton: {
    opacity: 0.7,
  },
  helperText: {
    marginTop: 12,
    fontFamily: fontType.regular,
    fontSize: 12,
    color: colors.subtext,
  },
  linkRow: {
    marginTop: 18,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  linkHint: {
    fontFamily: fontType.regular,
    fontSize: 13,
    color: colors.subtext,
  },
  linkText: {
    fontFamily: fontType.bold,
    fontSize: 13,
    color: colors.primary,
  },
});
