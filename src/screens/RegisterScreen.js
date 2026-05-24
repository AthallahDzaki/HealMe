import React, { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { colors, fontType } from '../../themes';
import { supabase } from '../services/supabaseClient';

export default function RegisterScreen({ navigation }) {
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [message, setMessage] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const onRegisterPress = async () => {
    const trimmedName = fullName.trim();
    const trimmedEmail = email.trim();

    if (!trimmedName || !trimmedEmail || !password) {
      setMessage('Nama, email, dan kata sandi wajib diisi.');
      return;
    }

    if (password !== confirmPassword) {
      setMessage('Konfirmasi kata sandi tidak sesuai.');
      return;
    }

    setIsLoading(true);
    setMessage('');
    const { data, error } = await supabase.auth.signUp({
      email: trimmedEmail,
      password,
      options: {
        data: {
          full_name: trimmedName,
        },
      },
    });

    if (error) {
      setMessage('Registrasi gagal. Silakan coba lagi.\nError : ' + error.message);
      console.log(error.message);
      setIsLoading(false);
      return;
    }

    if (data?.user) {
      await supabase.from('profiles').upsert({
        id: data.user.id,
        full_name: trimmedName,
        city: '',
        notification_settings: {},
        updated_at: new Date().toISOString(),
      });
    }

    setMessage('Registrasi berhasil. Cek email jika diperlukan verifikasi.');
    setIsLoading(false);
  };

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={styles.container} keyboardShouldPersistTaps="handled">
        <Text style={styles.badge}>HEALME ACCOUNT</Text>
        <Text style={styles.title}>Buat Akun Baru</Text>
        <Text style={styles.subtitle}>Lengkapi data berikut untuk membuat akun.</Text>

        <View style={styles.formCard}>
          <Text style={styles.fieldLabel}>Nama Lengkap</Text>
          <TextInput
            style={styles.fieldInput}
            placeholder="Nama sesuai identitas"
            value={fullName}
            onChangeText={setFullName}
            autoCapitalize="words"
          />

          <Text style={styles.fieldLabel}>Email</Text>
          <TextInput
            style={styles.fieldInput}
            placeholder="contoh@email.com"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />

          <Text style={styles.fieldLabel}>Kata Sandi</Text>
          <TextInput
            style={styles.fieldInput}
            placeholder="Buat kata sandi"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
          />

          <Text style={styles.fieldLabel}>Konfirmasi Kata Sandi</Text>
          <TextInput
            style={styles.fieldInput}
            placeholder="Ulangi kata sandi"
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            secureTextEntry
            autoCapitalize="none"
            autoCorrect={false}
          />

          <TouchableOpacity
            style={[styles.actionButton, isLoading && styles.disabledButton]}
            activeOpacity={0.9}
            onPress={onRegisterPress}
            disabled={isLoading}
          >
            <Text style={styles.actionText}>{isLoading ? 'Memproses...' : 'Register'}</Text>
          </TouchableOpacity>

          {!!message && <Text style={styles.helperText}>{message}</Text>}
        </View>

        <View style={styles.linkRow}>
          <Text style={styles.linkHint}>Sudah punya akun?</Text>
          <TouchableOpacity onPress={() => navigation.navigate('Login')}>
            <Text style={styles.linkText}>Masuk ke login</Text>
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
