import React, { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { ScrollView, StyleSheet, Switch, Text, View } from 'react-native';
import { colors, fontType } from '../../themes';
import MetricCard from '../components/MetricCard';
import SectionHeader from '../components/SectionHeader';
import { profileIdentity, profileNotificationOptions, profileTargets } from '../shared/data';

export default function ProfileScreen() {
  const [notificationState, setNotificationState] = useState(() =>
    profileNotificationOptions.reduce((result, item) => {
      result[item.id] = item.defaultValue;
      return result;
    }, {})
  );
  const [firstTarget, secondTarget] = profileTargets;

  const onToggleSetting = (settingId, nextValue) => {
    setNotificationState((current) => ({
      ...current,
      [settingId]: nextValue,
    }));
  };

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <SectionHeader title="Profil Pengguna" subtitle="Data personal dan kebiasaan harian" />
        <View style={styles.profileCard}>
          <View style={styles.avatar}>
            <Text style={styles.avatarText}>{profileIdentity.initials}</Text>
          </View>
          <View style={styles.identityWrap}>
            <Text style={styles.name}>{profileIdentity.name}</Text>
            <Text style={styles.meta}>{profileIdentity.city}</Text>
            <Text style={styles.meta}>{profileIdentity.registeredAt}</Text>
          </View>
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
      </ScrollView>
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
    paddingBottom: 28,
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
});
