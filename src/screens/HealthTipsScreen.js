import React, { useCallback, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { FlatList, Image, StyleSheet, Text, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { colors, fontType } from '../../themes';
import SectionHeader from '../components/SectionHeader';
import { healthTipsHighlight } from '../shared/data';
import { supabase } from '../services/supabaseClient';

const mapTipRow = (row) => ({
  ...row,
  imageUrl: row?.image_url || '',
});

const splitLines = (value = '') =>
  value
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter(Boolean);

const formatSectionText = (label, value) => {
  const lines = splitLines(value);
  if (lines.length === 0) {
    return `${label} -`;
  }
  if (lines.length === 1) {
    return `${label} ${lines[0]}`;
  }

  const [first, ...rest] = lines;
  if (first.endsWith(':')) {
    return `${label} ${first}\n${rest.map((line) => `- ${line}`).join('\n')}`;
  }

  return `${label}\n${lines.map((line) => `- ${line}`).join('\n')}`;
};

export default function HealthTipsScreen() {
  const [tips, setTips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  const fetchTips = useCallback(async () => {
    setLoading(true);
    setErrorMessage('');
    const { data, error } = await supabase
      .from('health_tips')
      .select('id, category, title, detail, image_url, created_at')
      .order('created_at', { ascending: false });

    if (error) {
      setErrorMessage('Gagal memuat tips kesehatan.');
      setTips([]);
    } else {
      setTips((data || []).map(mapTipRow));
    }

    setLoading(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchTips();
    }, [fetchTips])
  );

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />
      <FlatList
        data={tips}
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
            {loading && <Text style={styles.helperText}>Memuat data...</Text>}
            {!!errorMessage && <Text style={styles.helperText}>{errorMessage}</Text>}
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.tipCard}>
            {!!item.imageUrl && <Image style={styles.tipImage} source={{ uri: item.imageUrl }} />}
            <Text style={styles.tipCategory}>{item.category}</Text>
            <Text style={styles.tipTitle}>{item.title}</Text>
            <Text style={styles.tipDetail}>{formatSectionText('Detail:', item.detail)}</Text>
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>Belum ada tips</Text>
            <Text style={styles.emptyText}>Tambahkan tips baru lewat halaman pengelolaan.</Text>
          </View>
        }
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
  tipImage: {
    width: '100%',
    height: 140,
    borderRadius: 12,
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
  helperText: {
    marginTop: 10,
    color: colors.subtext,
    fontSize: 12,
    fontFamily: fontType.regular,
  },
  emptyCard: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    padding: 14,
  },
  emptyTitle: {
    color: colors.text,
    fontSize: 14,
    fontFamily: fontType.bold,
  },
  emptyText: {
    marginTop: 6,
    color: colors.subtext,
    fontSize: 13,
    lineHeight: 18,
    fontFamily: fontType.regular,
  },
});
