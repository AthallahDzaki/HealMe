import React, { useCallback, useMemo, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import {
  FlatList,
  Image,
  Modal,
  ScrollView,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { colors, fontType } from '../../themes';
import MetricCard from '../components/MetricCard';
import QuickActionButton from '../components/QuickActionButton';
import SectionHeader from '../components/SectionHeader';

import { quickActions } from '../shared/data';
import { supabase } from '../services/supabaseClient';

const mapDiseaseRow = (row) => ({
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

export default function HealMeScreen() {
  const [query, setQuery] = useState('');
  const [warningOnly, setWarningOnly] = useState(false);
  const [selectedDisease, setSelectedDisease] = useState(null);
  const [favoriteIds, setFavoriteIds] = useState([]);
  const [diseases, setDiseases] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');

  const fetchDiseases = useCallback(async () => {
    setLoading(true);
    setErrorMessage('');
    const { data, error } = await supabase
      .from('diseases')
      .select('id, name, symptoms, care, warning, image_url, urgent, created_at')
      .order('created_at', { ascending: false });

    if (error) {
      setErrorMessage('Gagal memuat data penyakit.');
      setDiseases([]);
    } else {
      setDiseases((data || []).map(mapDiseaseRow));
    }

    setLoading(false);
  }, []);

  useFocusEffect(
    useCallback(() => {
      fetchDiseases();
    }, [fetchDiseases])
  );

  const toggleFavorite = (id) => {
    setFavoriteIds((current) =>
      current.includes(id) ? current.filter((itemId) => itemId !== id) : [...current, id]
    );
  };

  const normalizedQuery = query.trim().toLowerCase();

  const filteredDiseases = useMemo(() => {
    return diseases.filter((item) => {
      const name = item?.name?.toLowerCase() || '';
      const symptoms = item?.symptoms?.toLowerCase() || '';
      const matchQuery = name.includes(normalizedQuery) || symptoms.includes(normalizedQuery);
      const isUrgent = item?.urgent === true || item?.urgent === 'true';
      const matchWarning = warningOnly ? isUrgent : true;
      return matchQuery && matchWarning;
    });
  }, [diseases, normalizedQuery, warningOnly]);

  const totalDiseases = diseases.length;
  const resultCount = filteredDiseases.length;

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        <View style={styles.heroCard}>
          <View style={styles.heroContent}>
            <Text style={styles.badge}>HEALME DIRECTORY</Text>
            <Text style={styles.heroTitle}>Direktori Penyakit Umum dan Perawatan Mandiri</Text>
            <Text style={styles.heroSubtitle}>
              Cari gejala, baca solusi awal, dan tahu kapan harus ke fasilitas kesehatan.
            </Text>
          </View>
          <Image
            style={styles.heroImage}
            source={{
              uri: 'https://images.unsplash.com/photo-1576091160550-2173dba999ef?auto=format&fit=crop&w=1000&q=80',
            }}
          />
        </View>

        <SectionHeader title="Ringkasan Direktori" subtitle="Data penyakit umum yang tersedia" />
        <View style={styles.metricRow}>
          <MetricCard
            label="Total Penyakit"
            value={`${totalDiseases}`}
            unit="data"
            hint="Diperbarui berkala"
          />
          <View style={styles.rowGap} />
          <MetricCard
            label="Hasil Pencarian"
            value={`${resultCount}`}
            unit="hasil"
            hint="Sesuai gejala"
          />
        </View>
        <Text style={styles.favoriteSummary}>Favorit tersimpan: {favoriteIds.length}</Text>

        <SectionHeader title="Cari Penyakit" subtitle="Ketik nama penyakit atau gejala" />
        <View style={styles.inputCard}>
          <Text style={styles.inputLabel}>Pencarian cepat</Text>
          <TextInput
            style={styles.textInput}
            placeholder="Contoh: demam, batuk, nyeri ulu hati"
            value={query}
            onChangeText={setQuery}
          />
          <View style={styles.switchRow}>
            <Text style={styles.switchLabel}>Tampilkan hanya kasus yang perlu kewaspadaan</Text>
            <Switch
              value={warningOnly}
              onValueChange={setWarningOnly}
              trackColor={{ false: '#CCD3D1', true: '#98D8D1' }}
              thumbColor={warningOnly ? colors.primary : '#F4F3F4'}
            />
          </View>
          <Text style={styles.scoreText}>Ditemukan {resultCount} entri dari pencarian Anda</Text>
        </View>

        <SectionHeader title="Kategori Cepat" subtitle="Akses gejala populer" />
        <FlatList
          data={quickActions}
          keyExtractor={(item) => item.id}
          horizontal
          showsHorizontalScrollIndicator={false}
          renderItem={({ item }) => (
            <QuickActionButton
              title={item.title}
              emoji={item.emoji}
              onPress={() => setQuery(item.title.toLowerCase())}
            />
          )}
        />

        <SectionHeader title="Daftar Penyakit" subtitle="Lengkap dengan solusi perawatan mandiri" />
        {loading && <Text style={styles.helperText}>Memuat data...</Text>}
        {!!errorMessage && <Text style={styles.helperText}>{errorMessage}</Text>}
        <FlatList
          data={filteredDiseases}
          keyExtractor={(item) => item.id}
          scrollEnabled={false}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.moodItem}
              activeOpacity={0.9}
              onPress={() => setSelectedDisease(item)}
            >
              {!!item.imageUrl && <Image style={styles.itemImage} source={{ uri: item.imageUrl }} />}
              <View style={styles.itemHeader}>
                <Text style={styles.moodTitle}>{item.name}</Text>
                <TouchableOpacity
                  style={[
                    styles.favoriteButton,
                    favoriteIds.includes(item.id) && styles.favoriteButtonActive,
                  ]}
                  activeOpacity={0.9}
                  onPress={(event) => {
                    event.stopPropagation();
                    toggleFavorite(item.id);
                  }}
                >
                  <Text
                    style={[
                      styles.favoriteButtonText,
                      favoriteIds.includes(item.id) && styles.favoriteButtonTextActive,
                    ]}
                  >
                    {favoriteIds.includes(item.id) ? 'Tersimpan' : 'Simpan'}
                  </Text>
                </TouchableOpacity>
              </View>
              <Text style={styles.moodNote}>{formatSectionText('Gejala:', item.symptoms)}</Text>
              <Text style={styles.moodNote}>{formatSectionText('Solusi Mandiri:', item.care)}</Text>
            </TouchableOpacity>
          )}
          ListEmptyComponent={
            <View style={styles.emptyCard}>
              <Text style={styles.emptyTitle}>Data tidak ditemukan</Text>
              <Text style={styles.emptyText}>Coba ubah kata kunci gejala atau nonaktifkan filter kewaspadaan.</Text>
            </View>
          }
        />

        <TouchableOpacity style={styles.primaryButton} activeOpacity={0.9}>
          <Text style={styles.primaryButtonText}>Buka Panduan Pertolongan Pertama</Text>
        </TouchableOpacity>
      </ScrollView>

      <Modal
        visible={!!selectedDisease}
        transparent
        animationType="slide"
        onRequestClose={() => setSelectedDisease(null)}
      >
        <View style={styles.modalBackdrop}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>{selectedDisease?.name}</Text>
            {!!selectedDisease?.imageUrl && (
              <Image style={styles.modalImage} source={{ uri: selectedDisease.imageUrl }} />
            )}
            <Text style={styles.modalBody}>
              {formatSectionText('Gejala Umum:', selectedDisease?.symptoms)}
            </Text>
            <Text style={styles.modalBody}>
              {formatSectionText('Solusi Mandiri:', selectedDisease?.care)}
            </Text>
            {!!selectedDisease?.warning && (
              <Text style={styles.modalBody}>
                {formatSectionText('Waspada:', selectedDisease?.warning)}
              </Text>
            )}
            <TouchableOpacity
              style={styles.modalButton}
              activeOpacity={0.9}
              onPress={() => setSelectedDisease(null)}
            >
              <Text style={styles.modalButtonText}>Tutup</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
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
    paddingBottom: 30,
  },
  heroCard: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 24,
    overflow: 'hidden',
  },
  heroContent: {
    padding: 16,
  },
  badge: {
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 999,
    backgroundColor: '#E5F4F1',
    color: colors.primary,
    fontSize: 11,
    fontFamily: fontType.medium,
    letterSpacing: 0.4,
  },
  heroTitle: {
    marginTop: 10,
    color: colors.text,
    fontFamily: fontType.bold,
    fontSize: 22,
    lineHeight: 30,
  },
  heroSubtitle: {
    marginTop: 6,
    color: colors.subtext,
    fontFamily: fontType.regular,
    fontSize: 13,
    lineHeight: 18,
  },
  heroImage: {
    width: '100%',
    height: 150,
  },
  metricRow: {
    flexDirection: 'row',
    alignItems: 'stretch',
  },
  rowGap: {
    width: 10,
  },
  inputCard: {
    backgroundColor: colors.card,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 14,
  },
  inputLabel: {
    color: colors.subtext,
    fontSize: 12,
    fontFamily: fontType.regular,
    marginBottom: 6,
  },
  textInput: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 10,
    color: colors.text,
    fontSize: 15,
    fontFamily: fontType.medium,
    backgroundColor: '#FAFDFC',
  },
  switchRow: {
    marginTop: 14,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  switchLabel: {
    flex: 1,
    marginRight: 8,
    color: colors.text,
    fontSize: 13,
    fontFamily: fontType.regular,
  },
  scoreText: {
    marginTop: 12,
    color: colors.secondary,
    fontFamily: fontType.bold,
    fontSize: 13,
  },
  favoriteSummary: {
    marginTop: 8,
    color: colors.primary,
    fontSize: 12,
    fontFamily: fontType.medium,
  },
  moodItem: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    padding: 12,
    marginBottom: 10,
  },
  itemImage: {
    width: '100%',
    height: 140,
    borderRadius: 12,
    marginBottom: 10,
  },
  itemHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  moodTitle: {
    color: colors.text,
    fontSize: 14,
    fontFamily: fontType.bold,
    flex: 1,
    marginRight: 8,
  },
  favoriteButton: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 999,
    paddingHorizontal: 10,
    paddingVertical: 5,
    backgroundColor: '#F8FBFA',
  },
  favoriteButtonActive: {
    borderColor: colors.primary,
    backgroundColor: '#E5F4F1',
  },
  favoriteButtonText: {
    color: colors.subtext,
    fontSize: 11,
    fontFamily: fontType.medium,
  },
  favoriteButtonTextActive: {
    color: colors.primary,
  },
  moodNote: {
    marginTop: 4,
    color: colors.subtext,
    fontSize: 13,
    lineHeight: 18,
    fontFamily: fontType.regular,
  },
  emptyCard: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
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
  primaryButton: {
    marginTop: 12,
    backgroundColor: colors.primary,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontFamily: fontType.bold,
  },
  helperText: {
    marginTop: 10,
    color: colors.subtext,
    fontSize: 12,
    fontFamily: fontType.regular,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.35)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: '#FFFFFF',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
  },
  modalTitle: {
    color: colors.text,
    fontSize: 18,
    fontFamily: fontType.bold,
    marginBottom: 8,
  },
  modalImage: {
    width: '100%',
    height: 160,
    borderRadius: 12,
    marginBottom: 10,
  },
  modalBody: {
    color: colors.subtext,
    fontSize: 14,
    lineHeight: 20,
    fontFamily: fontType.regular,
    marginBottom: 4,
  },
  modalButton: {
    marginTop: 16,
    backgroundColor: colors.secondary,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
  },
  modalButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontFamily: fontType.bold,
  },
});
