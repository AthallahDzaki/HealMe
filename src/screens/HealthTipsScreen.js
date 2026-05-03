import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { colors, fontType } from '../../themes';
import SectionHeader from '../components/SectionHeader';
import { healthTips, healthTipsHighlight } from '../shared/data';

export default function HealthTipsScreen() {
  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />
      <FlatList
        data={healthTips}
        keyExtractor={(item) => item.id}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.container}
        ListHeaderComponent={
          <View>
            <SectionHeader
              title="Tips Kesehatan Harian"
              subtitle="Panduan singkat agar tubuh tetap fit setiap hari"
            />
            <View style={styles.highlightCard}>
              <Text style={styles.highlightLabel}>{healthTipsHighlight.label}</Text>
              <Text style={styles.highlightTitle}>{healthTipsHighlight.title}</Text>
              <Text style={styles.highlightBody}>{healthTipsHighlight.body}</Text>
            </View>

            <SectionHeader title="Daftar Tips" subtitle="Simpan tips yang ingin kamu praktikkan" />
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.tipCard}>
            <Text style={styles.tipCategory}>{item.category}</Text>
            <Text style={styles.tipTitle}>{item.title}</Text>
            <Text style={styles.tipDetail}>{item.detail}</Text>
          </View>
        )}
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
  highlightCard: {
    marginTop: 6,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    padding: 16,
  },
  highlightLabel: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 999,
    backgroundColor: '#E5F4F1',
    color: colors.primary,
    fontSize: 11,
    fontFamily: fontType.medium,
    letterSpacing: 0.3,
  },
  highlightTitle: {
    marginTop: 10,
    color: colors.text,
    fontFamily: fontType.bold,
    fontSize: 20,
    lineHeight: 28,
  },
  highlightBody: {
    marginTop: 6,
    color: colors.subtext,
    fontFamily: fontType.regular,
    fontSize: 13,
    lineHeight: 19,
  },
  tipCard: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    padding: 14,
    marginBottom: 10,
  },
  tipCategory: {
    alignSelf: 'flex-start',
    backgroundColor: '#F2F8F7',
    borderRadius: 999,
    paddingHorizontal: 9,
    paddingVertical: 4,
    color: colors.secondary,
    fontFamily: fontType.medium,
    fontSize: 11,
  },
  tipTitle: {
    marginTop: 8,
    color: colors.text,
    fontFamily: fontType.bold,
    fontSize: 15,
    lineHeight: 22,
  },
  tipDetail: {
    marginTop: 4,
    color: colors.subtext,
    fontFamily: fontType.regular,
    fontSize: 13,
    lineHeight: 18,
  },
});
