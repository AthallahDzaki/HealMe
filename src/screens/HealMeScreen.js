import React, { useMemo, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import {
  FlatList,
  Image,
  Modal,
  ScrollView,
  SectionList,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { colors, fontType } from '../../themes';
import MetricCard from '../components/MetricCard';
import QuickActionButton from '../components/QuickActionButton';
import SectionHeader from '../components/SectionHeader';

const quickActions = [
  { id: 'qa-1', title: 'Demam', emoji: 'D' },
  { id: 'qa-2', title: 'Batuk', emoji: 'B' },
  { id: 'qa-3', title: 'Diare', emoji: 'R' },
  { id: 'qa-4', title: 'Sakit Kepala', emoji: 'K' },
];

const diseaseSections = [
  {
    id: 'respirasi',
    title: 'Respirasi',
    data: [
      {
        id: 'd1',
        name: 'Flu',
        symptoms: 'Demam ringan, hidung tersumbat, nyeri tenggorokan',
        care: 'Istirahat, minum air hangat, konsumsi makanan bergizi',
        warning: 'Ke dokter jika demam lebih dari 3 hari atau sesak napas',
        urgent: false,
      },
      {
        id: 'd2',
        name: 'Batuk Pilek',
        symptoms: 'Batuk, pilek, tenggorokan gatal',
        care: 'Perbanyak cairan, gunakan humidifier, hindari asap rokok',
        warning: 'Ke dokter jika batuk berdahak darah atau lebih dari 2 minggu',
        urgent: true,
      },
    ],
  },
  {
    id: 'pencernaan',
    title: 'Pencernaan',
    data: [
      {
        id: 'd3',
        name: 'Diare Ringan',
        symptoms: 'BAB cair lebih sering, perut mulas',
        care: 'Oralit, makanan lunak, hindari makanan pedas dan berlemak',
        warning: 'Ke dokter jika ada darah pada feses atau dehidrasi berat',
        urgent: true,
      },
      {
        id: 'd4',
        name: 'Maag',
        symptoms: 'Perih ulu hati, mual, kembung',
        care: 'Makan porsi kecil tapi sering, hindari kopi dan makanan asam',
        warning: 'Ke dokter jika nyeri dada berat atau muntah berulang',
        urgent: false,
      },
    ],
  },
  {
    id: 'umum',
    title: 'Keluhan Umum',
    data: [
      {
        id: 'd5',
        name: 'Sakit Kepala Tegang',
        symptoms: 'Kepala terasa berat, leher kaku, mudah lelah',
        care: 'Istirahat, kompres hangat, peregangan ringan',
        warning: 'Ke dokter jika sakit kepala mendadak sangat hebat',
        urgent: true,
      },
      {
        id: 'd6',
        name: 'Nyeri Otot Ringan',
        symptoms: 'Nyeri pada area otot setelah aktivitas',
        care: 'Kompres dingin atau hangat, peregangan, tidur cukup',
        warning: 'Ke dokter jika nyeri disertai bengkak berat atau demam tinggi',
        urgent: false,
      },
    ],
  },
];

export default function HealMeScreen() {
  const [query, setQuery] = useState('');
  const [warningOnly, setWarningOnly] = useState(false);
  const [selectedDisease, setSelectedDisease] = useState(null);

  const normalizedQuery = query.trim().toLowerCase();

  const filteredSections = useMemo(() => {
    return diseaseSections
      .map((section) => {
        const filteredData = section.data.filter((item) => {
          const matchQuery =
            item.name.toLowerCase().includes(normalizedQuery) ||
            item.symptoms.toLowerCase().includes(normalizedQuery);
          const matchWarning = warningOnly ? item.urgent : true;
          return matchQuery && matchWarning;
        });
        return { ...section, data: filteredData };
      })
      .filter((section) => section.data.length > 0);
  }, [normalizedQuery, warningOnly]);

  const totalDiseases = diseaseSections.reduce((sum, section) => sum + section.data.length, 0);
  const resultCount = filteredSections.reduce((sum, section) => sum + section.data.length, 0);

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
        <SectionList
          sections={filteredSections}
          keyExtractor={(item) => item.id}
          scrollEnabled={false}
          renderSectionHeader={({ section }) => <Text style={styles.sectionTitle}>{section.title}</Text>}
          renderItem={({ item }) => (
            <TouchableOpacity
              style={styles.moodItem}
              activeOpacity={0.9}
              onPress={() => setSelectedDisease(item)}
            >
              <Text style={styles.moodTitle}>{item.name}</Text>
              <Text style={styles.moodNote}>Gejala: {item.symptoms}</Text>
              <Text style={styles.moodNote}>Solusi Mandiri: {item.care}</Text>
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
            <Text style={styles.modalBody}>Gejala Umum: {selectedDisease?.symptoms}</Text>
            <Text style={styles.modalBody}>Solusi Mandiri: {selectedDisease?.care}</Text>
            <Text style={styles.modalBody}>Waspada: {selectedDisease?.warning}</Text>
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
  sectionTitle: {
    paddingVertical: 8,
    color: colors.primary,
    fontSize: 14,
    fontFamily: fontType.bold,
  },
  moodItem: {
    backgroundColor: colors.card,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    padding: 12,
    marginBottom: 10,
  },
  moodTitle: {
    color: colors.text,
    fontSize: 14,
    fontFamily: fontType.bold,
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
