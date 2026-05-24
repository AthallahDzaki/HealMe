import React, { useEffect, useMemo, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import {
  ActivityIndicator,
  Pressable,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, fontType } from '../../themes';
import MetricCard from '../components/MetricCard';
import SectionHeader from '../components/SectionHeader';
import { profileNotificationOptions, profileTargets } from '../shared/data';
import { supabase } from '../services/supabaseClient';

const buildNotificationState = () =>
  profileNotificationOptions.reduce((result, item) => {
    result[item.id] = item.defaultValue;
    return result;
  }, {});

const emptyProfile = {
  fullName: '',
  city: '',
  createdAt: '',
};

const getInitials = (fullName) => {
  if (!fullName) {
    return 'HM';
  }
  return fullName
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0].toUpperCase())
    .join('');
};

export default function ProfileScreen({ navigation }) {
  const [notificationState, setNotificationState] = useState(buildNotificationState);
  const [profile, setProfile] = useState(emptyProfile);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [firstTarget, secondTarget] = profileTargets;

  const initials = useMemo(() => getInitials(profile.fullName), [profile.fullName]);
  const registeredAt = profile.createdAt
    ? `Terdaftar sejak ${profile.createdAt.slice(0, 10)}`
    : 'Terdaftar sejak -';

  const loadProfile = async () => {
    setLoading(true);
    setMessage('');
    const { data: sessionData } = await supabase.auth.getSession();
    const session = sessionData?.session;

    if (!session?.user) {
      setLoading(false);
      return;
    }

    const { data, error } = await supabase
      .from('profiles')
      .select('full_name, city, created_at, notification_settings')
      .eq('id', session.user.id)
      .single();

    if (error && error.code !== 'PGRST116') {
      setMessage('Gagal memuat profil.');
      setLoading(false);
      return;
    }

    setProfile({
      fullName: data?.full_name || session.user.user_metadata?.full_name || '',
      city: data?.city || '',
      createdAt: data?.created_at || '',
    });

    if (data?.notification_settings) {
      setNotificationState((current) => ({
        ...current,
        ...data.notification_settings,
      }));
    }

    setLoading(false);
  };

  useEffect(() => {
    loadProfile();
  }, []);

  const onToggleSetting = (settingId, nextValue) => {
    setNotificationState((current) => ({
      ...current,
      [settingId]: nextValue,
    }));
  };

  const onSaveProfile = async () => {
    const { data: sessionData } = await supabase.auth.getSession();
    const session = sessionData?.session;

    if (!session?.user) {
      setMessage('Sesi tidak ditemukan.');
      return;
    }

    setSaving(true);
    setMessage('');
    const updates = {
      id: session.user.id,
      full_name: profile.fullName.trim(),
      city: profile.city.trim(),
      notification_settings: notificationState,
      updated_at: new Date().toISOString(),
    };

    const { error } = await supabase.from('profiles').upsert(updates);

    if (error) {
      setMessage('Gagal menyimpan profil.');
    } else {
      setMessage('Profil tersimpan.');
    }

    setSaving(false);
  };

  const onLogout = async () => {
    setSaving(true);
    const { error } = await supabase.auth.signOut();
    if (error) {
      setMessage('Gagal logout. Silakan coba lagi.');
      setSaving(false);
    }
  };

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <SectionHeader title="Profil Pengguna" subtitle="Data personal dan kebiasaan harian" />
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{initials}</Text>
          </View>
          <View style={styles.identityWrap}>
            <Text style={styles.name}>{profile.fullName || 'Pengguna HealMe'}</Text>
            <Text style={styles.meta}>{profile.city || 'Lokasi belum diatur'}</Text>
            <Text style={styles.meta}>{registeredAt}</Text>
          </View>
        </View>

        {loading && (
          <View style={styles.loadingRow}>
            <ActivityIndicator size="small" color={colors.primary} />
            <Text style={styles.helperText}>Memuat profil...</Text>
          </View>
        )}

        <SectionHeader title="Edit Profil" subtitle="Perbarui nama dan lokasi kamu" />
        <View style={styles.formCard}>
          <Text style={styles.fieldLabel}>Nama Lengkap</Text>
          <TextInput
            style={styles.fieldInput}
            placeholder="Nama lengkap"
            value={profile.fullName}
            onChangeText={(value) => setProfile((current) => ({ ...current, fullName: value }))}
            autoCapitalize="words"
          />

          <Text style={styles.fieldLabel}>Kota / Domisili</Text>
          <TextInput
            style={styles.fieldInput}
            placeholder="Contoh: Malang"
            value={profile.city}
            onChangeText={(value) => setProfile((current) => ({ ...current, city: value }))}
            autoCapitalize="words"
          />

          <TouchableOpacity
            style={[styles.primaryButton, saving && styles.disabledButton]}
            onPress={onSaveProfile}
            disabled={saving}
          >
            <Text style={styles.primaryButtonText}>{saving ? 'Menyimpan...' : 'Simpan Profil'}</Text>
          </TouchableOpacity>

          {!!message && <Text style={styles.helperText}>{message}</Text>}
        </View>

        <SectionHeader title="Target Kesehatan" subtitle="Ringkasan progres mingguan" />
        <View style={styles.metricRow}>
          <MetricCard
            label={firstTarget.label}
            value={firstTarget.value}
            unit={firstTarget.unit}
            hint={firstTarget.hint}
          />
          <View style={styles.rowGap} />
          <MetricCard
            label={secondTarget.label}
            value={secondTarget.value}
            unit={secondTarget.unit}
            hint={secondTarget.hint}
          />
        </View>

        <SectionHeader title="Pengaturan Notifikasi" subtitle="Pilih pengingat yang ingin diaktifkan" />
        <View style={styles.settingCard}>
          {profileNotificationOptions.map((option, index) => (
            <SettingRow
              key={option.id}
              title={option.title}
              subtitle={option.subtitle}
              value={!!notificationState[option.id]}
              onChange={(nextValue) => onToggleSetting(option.id, nextValue)}
              isLast={index === profileNotificationOptions.length - 1}
            />
          ))}
        </View>

        <TouchableOpacity
          style={[styles.logoutButton, saving && styles.disabledButton]}
          onPress={onLogout}
          disabled={saving}
        >
          <Text style={styles.logoutButtonText}>Logout</Text>
        </TouchableOpacity>
      </ScrollView>

      <Pressable
        style={({ pressed }) => [styles.fab, pressed && styles.fabPressed]}
        onPress={() => navigation.navigate('Manage')}
        accessibilityRole="button"
        accessibilityLabel="Kelola konten"
      >
        <Ionicons name="create-outline" size={22} color="#FFFFFF" />
      </Pressable>
    </View>
  );
}

function SettingRow({ title, subtitle, value, onChange, isLast }) {
  return (
    <View style={[styles.settingRow, isLast && styles.settingRowLast]}>
      <View style={styles.settingTextWrap}>
        <Text style={styles.settingTitle}>{title}</Text>
        <Text style={styles.settingSubtitle}>{subtitle}</Text>
      </View>
      <Switch
        value={value}
        onValueChange={onChange}
        trackColor={{ false: '#CCD3D1', true: '#98D8D1' }}
        thumbColor={value ? colors.primary : '#F4F3F4'}
      />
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
    paddingBottom: 120,
  },
  profileCard: {
    marginTop: 4,
    padding: 16,
    borderRadius: 16,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: 'row',
    alignItems: 'center',
  },
  avatar: {
    width: 56,
    height: 56,
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#E5F4F1',
  },
  avatarText: {
    color: colors.primary,
    fontFamily: fontType.bold,
    fontSize: 18,
  },
  identityWrap: {
    marginLeft: 12,
    flex: 1,
  },
  name: {
    color: colors.text,
    fontFamily: fontType.bold,
    fontSize: 18,
  },
  meta: {
    marginTop: 2,
    color: colors.subtext,
    fontFamily: fontType.regular,
    fontSize: 12,
  },
  metricRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  rowGap: {
    width: 10,
  },
  settingCard: {
    marginTop: 4,
    borderRadius: 16,
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 14,
    paddingVertical: 2,
  },
  settingRow: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#EEF3F2',
    flexDirection: 'row',
    alignItems: 'center',
  },
  settingRowLast: {
    borderBottomWidth: 0,
  },
  settingTextWrap: {
    flex: 1,
    marginRight: 10,
  },
  settingTitle: {
    color: colors.text,
    fontFamily: fontType.medium,
    fontSize: 14,
  },
  settingSubtitle: {
    marginTop: 2,
    color: colors.subtext,
    fontFamily: fontType.regular,
    fontSize: 12,
    lineHeight: 17,
  },
  formCard: {
    marginTop: 4,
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
  primaryButton: {
    marginTop: 16,
    backgroundColor: colors.primary,
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
  },
  primaryButtonText: {
    fontFamily: fontType.bold,
    fontSize: 14,
    color: '#FFFFFF',
    letterSpacing: 0.3,
  },
  helperText: {
    marginTop: 12,
    fontFamily: fontType.regular,
    fontSize: 12,
    color: colors.subtext,
  },
  loadingRow: {
    marginTop: 10,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  logoutButton: {
    marginTop: 20,
    borderWidth: 1,
    borderColor: '#F1B1B1',
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#FCECEC',
  },
  logoutButtonText: {
    color: '#CC4C4C',
    fontSize: 14,
    fontFamily: fontType.bold,
  },
  disabledButton: {
    opacity: 0.7,
  },
  fab: {
    position: 'absolute',
    right: 18,
    bottom: 88,
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 6,
    shadowColor: '#000000',
    shadowOpacity: 0.18,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 8,
  },
  fabPressed: {
    transform: [{ scale: 0.96 }],
  },
});
