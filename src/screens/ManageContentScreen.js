import React, { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import {
  FlatList,
  Image,
  StyleSheet,
  Switch,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { colors, fontType } from '../../themes';
import SectionHeader from '../components/SectionHeader';
import { supabase } from '../services/supabaseClient';

const emptyDiseaseForm = {
  name: '',
  symptoms: '',
  care: '',
  warning: '',
  imageUrl: '',
  urgent: false,
};

const emptyTipForm = {
  category: '',
  title: '',
  detail: '',
  imageUrl: '',
};

const mapDiseaseRow = (row) => ({
  ...row,
  imageUrl: row?.image_url || '',
});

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

export default function ManageContentScreen({ navigation, route }) {
  const initialSection = route?.params?.section === 'tips' ? 'tips' : 'diseases';
  const [activeSection, setActiveSection] = useState(initialSection);

  const [diseases, setDiseases] = useState([]);
  const [diseaseLoading, setDiseaseLoading] = useState(true);
  const [diseaseError, setDiseaseError] = useState('');
  const [diseaseFormMessage, setDiseaseFormMessage] = useState('');
  const [diseaseSaving, setDiseaseSaving] = useState(false);
  const [editingDiseaseId, setEditingDiseaseId] = useState(null);
  const [diseaseForm, setDiseaseForm] = useState(emptyDiseaseForm);

  const [tips, setTips] = useState([]);
  const [tipLoading, setTipLoading] = useState(true);
  const [tipError, setTipError] = useState('');
  const [tipFormMessage, setTipFormMessage] = useState('');
  const [tipSaving, setTipSaving] = useState(false);
  const [editingTipId, setEditingTipId] = useState(null);
  const [tipForm, setTipForm] = useState(emptyTipForm);

  useEffect(() => {
    if (route?.params?.section) {
      setActiveSection(route.params.section);
    }
  }, [route?.params?.section]);

  const loadDiseases = async () => {
    setDiseaseLoading(true);
    setDiseaseError('');
    const { data, error } = await supabase
      .from('diseases')
      .select('id, name, symptoms, care, warning, image_url, urgent, created_at')
      .order('created_at', { ascending: false });

    if (error) {
      setDiseaseError('Gagal memuat data penyakit.');
      setDiseases([]);
    } else {
      setDiseases((data || []).map(mapDiseaseRow));
    }
    setDiseaseLoading(false);
  };

  const loadTips = async () => {
    setTipLoading(true);
    setTipError('');
    const { data, error } = await supabase
      .from('health_tips')
      .select('id, category, title, detail, image_url, created_at')
      .order('created_at', { ascending: false });

    if (error) {
      setTipError('Gagal memuat tips kesehatan.');
      setTips([]);
    } else {
      setTips((data || []).map(mapTipRow));
    }
    setTipLoading(false);
  };

  useEffect(() => {
    loadDiseases();
    loadTips();
  }, []);

  const resetDiseaseForm = () => {
    setDiseaseForm(emptyDiseaseForm);
    setEditingDiseaseId(null);
  };

  const resetTipForm = () => {
    setTipForm(emptyTipForm);
    setEditingTipId(null);
  };

  const handleDiseaseSubmit = async () => {
    if (!diseaseForm.name.trim()) {
      setDiseaseFormMessage('Nama penyakit wajib diisi.');
      return;
    }

    setDiseaseSaving(true);
    setDiseaseFormMessage('');
    const payload = {
      name: diseaseForm.name.trim(),
      symptoms: diseaseForm.symptoms.trim(),
      care: diseaseForm.care.trim(),
      warning: diseaseForm.warning.trim(),
      image_url: diseaseForm.imageUrl.trim(),
      urgent: !!diseaseForm.urgent,
      updated_at: new Date().toISOString(),
    };

    if (editingDiseaseId) {
      const { data, error } = await supabase
        .from('diseases')
        .update(payload)
        .eq('id', editingDiseaseId)
        .select()
        .single();

      if (error) {
        setDiseaseFormMessage('Gagal menyimpan perubahan.');
      } else {
        const updated = mapDiseaseRow(data);
        setDiseases((current) => current.map((item) => (item.id === editingDiseaseId ? updated : item)));
        setDiseaseFormMessage('Perubahan tersimpan.');
        resetDiseaseForm();
      }
    } else {
      const { data, error } = await supabase.from('diseases').insert(payload).select().single();

      if (error) {
        setDiseaseFormMessage('Gagal menambahkan data.');
      } else {
        const created = mapDiseaseRow(data);
        setDiseases((current) => [created, ...current]);
        setDiseaseFormMessage('Data berhasil ditambahkan.');
        resetDiseaseForm();
      }
    }

    setDiseaseSaving(false);
  };

  const handleDiseaseEdit = (item) => {
    setEditingDiseaseId(item.id);
    setDiseaseForm({
      name: item?.name || '',
      symptoms: item?.symptoms || '',
      care: item?.care || '',
      warning: item?.warning || '',
      imageUrl: item?.imageUrl || '',
      urgent: !!item?.urgent,
    });
    setDiseaseFormMessage('');
  };

  const handleDiseaseDelete = async (id) => {
    setDiseaseSaving(true);
    setDiseaseFormMessage('');
    const { error } = await supabase.from('diseases').delete().eq('id', id);

    if (error) {
      setDiseaseFormMessage('Gagal menghapus data.');
    } else {
      setDiseases((current) => current.filter((item) => item.id !== id));
      if (editingDiseaseId === id) {
        resetDiseaseForm();
      }
    }

    setDiseaseSaving(false);
  };

  const handleTipSubmit = async () => {
    if (!tipForm.title.trim()) {
      setTipFormMessage('Judul tips wajib diisi.');
      return;
    }

    setTipSaving(true);
    setTipFormMessage('');
    const payload = {
      category: tipForm.category.trim(),
      title: tipForm.title.trim(),
      detail: tipForm.detail.trim(),
      image_url: tipForm.imageUrl.trim(),
      updated_at: new Date().toISOString(),
    };

    if (editingTipId) {
      const { data, error } = await supabase
        .from('health_tips')
        .update(payload)
        .eq('id', editingTipId)
        .select()
        .single();

      if (error) {
        setTipFormMessage('Gagal menyimpan perubahan.');
      } else {
        const updated = mapTipRow(data);
        setTips((current) => current.map((item) => (item.id === editingTipId ? updated : item)));
        setTipFormMessage('Perubahan tersimpan.');
        resetTipForm();
      }
    } else {
      const { data, error } = await supabase.from('health_tips').insert(payload).select().single();

      if (error) {
        setTipFormMessage('Gagal menambahkan tips.');
      } else {
        const created = mapTipRow(data);
        setTips((current) => [created, ...current]);
        setTipFormMessage('Tips baru ditambahkan.');
        resetTipForm();
      }
    }

    setTipSaving(false);
  };

  const handleTipEdit = (item) => {
    setEditingTipId(item.id);
    setTipForm({
      category: item?.category || '',
      title: item?.title || '',
      detail: item?.detail || '',
      imageUrl: item?.imageUrl || '',
    });
    setTipFormMessage('');
  };

  const handleTipDelete = async (id) => {
    setTipSaving(true);
    setTipFormMessage('');
    const { error } = await supabase.from('health_tips').delete().eq('id', id);

    if (error) {
      setTipFormMessage('Gagal menghapus tips.');
    } else {
      setTips((current) => current.filter((item) => item.id !== id));
      if (editingTipId === id) {
        resetTipForm();
      }
    }

    setTipSaving(false);
  };

  const renderScreenHeader = () => (
    <View>
      <View style={styles.topRow}>
        <TouchableOpacity style={styles.backButton} onPress={() => navigation.goBack()}>
          <Ionicons name="chevron-back" size={18} color={colors.text} />
          <Text style={styles.backText}>Kembali</Text>
        </TouchableOpacity>
      </View>
      <Text style={styles.screenTitle}>Kelola Konten</Text>
      <Text style={styles.screenSubtitle}>Tambah, ubah, atau hapus data</Text>

      <View style={styles.toggleRow}>
        <TouchableOpacity
          style={[styles.toggleButton, activeSection === 'diseases' && styles.toggleButtonActive]}
          onPress={() => setActiveSection('diseases')}
        >
          <Text
            style={[styles.toggleButtonText, activeSection === 'diseases' && styles.toggleButtonTextActive]}
          >
            Penyakit
          </Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.toggleButton, activeSection === 'tips' && styles.toggleButtonActive]}
          onPress={() => setActiveSection('tips')}
        >
          <Text style={[styles.toggleButtonText, activeSection === 'tips' && styles.toggleButtonTextActive]}>
            Tips
          </Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  const renderDiseaseHeader = () => (
    <View>
      {renderScreenHeader()}
      <SectionHeader title="Kelola Penyakit" subtitle="Tambah atau perbarui data penyakit" />
      <View style={styles.formCard}>
        <Text style={styles.fieldLabel}>Nama Penyakit</Text>
        <TextInput
          style={styles.fieldInput}
          placeholder="Contoh: Flu"
          value={diseaseForm.name}
          onChangeText={(value) => setDiseaseForm((current) => ({ ...current, name: value }))}
        />

        <Text style={styles.fieldLabel}>Gejala</Text>
        <TextInput
          style={[styles.fieldInput, styles.paragraphInput]}
          placeholder="Gejala umum"
          value={diseaseForm.symptoms}
          onChangeText={(value) => setDiseaseForm((current) => ({ ...current, symptoms: value }))}
          multiline
          numberOfLines={4}
          textAlignVertical="top"
        />

        <Text style={styles.fieldLabel}>Solusi Mandiri</Text>
        <TextInput
          style={[styles.fieldInput, styles.paragraphInput]}
          placeholder="Perawatan mandiri"
          value={diseaseForm.care}
          onChangeText={(value) => setDiseaseForm((current) => ({ ...current, care: value }))}
          multiline
          numberOfLines={4}
          textAlignVertical="top"
        />

        <Text style={styles.fieldLabel}>Peringatan</Text>
        <TextInput
          style={[styles.fieldInput, styles.paragraphInput]}
          placeholder="Kondisi yang perlu diwaspadai"
          value={diseaseForm.warning}
          onChangeText={(value) => setDiseaseForm((current) => ({ ...current, warning: value }))}
          multiline
          numberOfLines={4}
          textAlignVertical="top"
        />

        <Text style={styles.fieldLabel}>Image URL</Text>
        <TextInput
          style={styles.fieldInput}
          placeholder="https://..."
          value={diseaseForm.imageUrl}
          onChangeText={(value) => setDiseaseForm((current) => ({ ...current, imageUrl: value }))}
          autoCapitalize="none"
        />

        <View style={styles.switchRow}>
          <Text style={styles.switchLabel}>Butuh kewaspadaan</Text>
          <Switch
            value={!!diseaseForm.urgent}
            onValueChange={(value) => setDiseaseForm((current) => ({ ...current, urgent: value }))}
            trackColor={{ false: '#CCD3D1', true: '#98D8D1' }}
            thumbColor={diseaseForm.urgent ? colors.primary : '#F4F3F4'}
          />
        </View>

        <View style={styles.formActions}>
          <TouchableOpacity
            style={[styles.primaryButton, diseaseSaving && styles.disabledButton]}
            activeOpacity={0.9}
            onPress={handleDiseaseSubmit}
            disabled={diseaseSaving}
          >
            <Text style={styles.primaryButtonText}>
              {editingDiseaseId ? 'Update Data' : 'Tambah Data'}
            </Text>
          </TouchableOpacity>
          {editingDiseaseId && (
            <TouchableOpacity
              style={styles.secondaryButton}
              onPress={() => {
                resetDiseaseForm();
                setDiseaseFormMessage('');
              }}
            >
              <Text style={styles.secondaryButtonText}>Batal</Text>
            </TouchableOpacity>
          )}
        </View>
        {!!diseaseFormMessage && <Text style={styles.helperText}>{diseaseFormMessage}</Text>}
        {!!diseaseError && <Text style={styles.helperText}>{diseaseError}</Text>}
      </View>

      <SectionHeader title="Daftar Penyakit" subtitle="Data penyakit terbaru" />
      {diseaseLoading && <Text style={styles.helperText}>Memuat data...</Text>}
    </View>
  );

  const renderTipHeader = () => (
    <View>
      {renderScreenHeader()}
      <SectionHeader title="Kelola Tips" subtitle="Tambah atau perbarui tips kesehatan" />
      <View style={styles.formCard}>
        <Text style={styles.fieldLabel}>Kategori</Text>
        <TextInput
          style={styles.fieldInput}
          placeholder="Contoh: Hidrasi"
          value={tipForm.category}
          onChangeText={(value) => setTipForm((current) => ({ ...current, category: value }))}
        />

        <Text style={styles.fieldLabel}>Judul</Text>
        <TextInput
          style={styles.fieldInput}
          placeholder="Judul tips"
          value={tipForm.title}
          onChangeText={(value) => setTipForm((current) => ({ ...current, title: value }))}
        />

        <Text style={styles.fieldLabel}>Detail</Text>
        <TextInput
          style={[styles.fieldInput, styles.paragraphInput]}
          placeholder="Isi detail tips"
          value={tipForm.detail}
          onChangeText={(value) => setTipForm((current) => ({ ...current, detail: value }))}
          multiline
          numberOfLines={4}
          textAlignVertical="top"
        />

        <Text style={styles.fieldLabel}>Image URL</Text>
        <TextInput
          style={styles.fieldInput}
          placeholder="https://..."
          value={tipForm.imageUrl}
          onChangeText={(value) => setTipForm((current) => ({ ...current, imageUrl: value }))}
          autoCapitalize="none"
        />

        <View style={styles.formActions}>
          <TouchableOpacity
            style={[styles.primaryButton, tipSaving && styles.disabledButton]}
            onPress={handleTipSubmit}
            disabled={tipSaving}
          >
            <Text style={styles.primaryButtonText}>{editingTipId ? 'Update Tips' : 'Tambah Tips'}</Text>
          </TouchableOpacity>
          {editingTipId && (
            <TouchableOpacity
              style={styles.secondaryButton}
              onPress={() => {
                resetTipForm();
                setTipFormMessage('');
              }}
            >
              <Text style={styles.secondaryButtonText}>Batal</Text>
            </TouchableOpacity>
          )}
        </View>

        {!!tipFormMessage && <Text style={styles.helperText}>{tipFormMessage}</Text>}
        {!!tipError && <Text style={styles.helperText}>{tipError}</Text>}
      </View>

      <SectionHeader title="Daftar Tips" subtitle="Tips kesehatan terbaru" />
      {tipLoading && <Text style={styles.helperText}>Memuat data...</Text>}
    </View>
  );

  return (
    <View style={styles.screen}>
      <StatusBar style="dark" />
      {activeSection === 'diseases' ? (
        <FlatList
          data={diseases}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.container}
          ListHeaderComponent={renderDiseaseHeader()}
          renderItem={({ item }) => (
            <View style={styles.listCard}>
              {!!item.imageUrl && <Image style={styles.listImage} source={{ uri: item.imageUrl }} />}
              <Text style={styles.listTitle}>{item.name}</Text>
              <Text style={styles.listDetail}>{formatSectionText('Gejala:', item.symptoms)}</Text>
              <Text style={styles.listDetail}>{formatSectionText('Solusi:', item.care)}</Text>
              {!!item.warning && (
                <Text style={styles.listDetail}>{formatSectionText('Waspada:', item.warning)}</Text>
              )}
              <View style={styles.itemActions}>
                <TouchableOpacity style={styles.secondaryButton} onPress={() => handleDiseaseEdit(item)}>
                  <Text style={styles.secondaryButtonText}>Edit</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.deleteButton, diseaseSaving && styles.disabledButton]}
                  onPress={() => handleDiseaseDelete(item.id)}
                  disabled={diseaseSaving}
                >
                  <Text style={styles.deleteButtonText}>Hapus</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
          ListEmptyComponent={
            !diseaseLoading ? (
              <View style={styles.emptyCard}>
                <Text style={styles.emptyTitle}>Belum ada data</Text>
                <Text style={styles.emptyText}>Tambahkan data penyakit lewat form di atas.</Text>
              </View>
            ) : null
          }
        />
      ) : (
        <FlatList
          data={tips}
          keyExtractor={(item) => item.id}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.container}
          ListHeaderComponent={renderTipHeader()}
          renderItem={({ item }) => (
            <View style={styles.tipCard}>
              {!!item.imageUrl && <Image style={styles.tipImage} source={{ uri: item.imageUrl }} />}
              <Text style={styles.tipCategory}>{item.category}</Text>
              <Text style={styles.tipTitle}>{item.title}</Text>
              <Text style={styles.tipDetail}>{item.detail}</Text>
              <View style={styles.itemActions}>
                <TouchableOpacity style={styles.secondaryButton} onPress={() => handleTipEdit(item)}>
                  <Text style={styles.secondaryButtonText}>Edit</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.deleteButton, tipSaving && styles.disabledButton]}
                  onPress={() => handleTipDelete(item.id)}
                  disabled={tipSaving}
                >
                  <Text style={styles.deleteButtonText}>Hapus</Text>
                </TouchableOpacity>
              </View>
            </View>
          )}
          ListEmptyComponent={
            !tipLoading ? (
              <View style={styles.emptyCard}>
                <Text style={styles.emptyTitle}>Belum ada tips</Text>
                <Text style={styles.emptyText}>Tambahkan tips baru lewat form di atas.</Text>
              </View>
            ) : null
          }
        />
      )}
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
    paddingTop: 24,
    paddingBottom: 32,
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  backButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    paddingVertical: 6,
  },
  backText: {
    fontFamily: fontType.medium,
    color: colors.text,
    fontSize: 13,
  },
  screenTitle: {
    marginTop: 4,
    fontFamily: fontType.bold,
    fontSize: 22,
    color: colors.text,
  },
  screenSubtitle: {
    marginTop: 4,
    fontFamily: fontType.regular,
    fontSize: 13,
    color: colors.subtext,
  },
  toggleRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 14,
    marginBottom: 6,
  },
  toggleButton: {
    flex: 1,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
    paddingVertical: 8,
    alignItems: 'center',
    backgroundColor: colors.card,
  },
  toggleButtonActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  toggleButtonText: {
    fontFamily: fontType.medium,
    fontSize: 12,
    color: colors.text,
  },
  toggleButtonTextActive: {
    color: '#FFFFFF',
  },
  formCard: {
    marginTop: 6,
    borderRadius: 18,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    padding: 16,
  },
  fieldLabel: {
    marginTop: 12,
    marginBottom: 6,
    color: colors.text,
    fontSize: 13,
    fontFamily: fontType.medium,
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
  paragraphInput: {
    minHeight: 96,
  },
  switchRow: {
    marginTop: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  switchLabel: {
    flex: 1,
    marginRight: 12,
    fontFamily: fontType.regular,
    fontSize: 12,
    color: colors.subtext,
  },
  formActions: {
    marginTop: 14,
    gap: 10,
  },
  primaryButton: {
    backgroundColor: colors.primary,
    borderRadius: 14,
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
  },
  primaryButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontFamily: fontType.bold,
  },
  secondaryButton: {
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
  },
  secondaryButtonText: {
    color: colors.text,
    fontSize: 13,
    fontFamily: fontType.medium,
  },
  deleteButton: {
    borderWidth: 1,
    borderColor: '#F1B1B1',
    borderRadius: 14,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 18,
    backgroundColor: '#FCECEC',
  },
  deleteButtonText: {
    color: '#CC4C4C',
    fontSize: 13,
    fontFamily: fontType.medium,
  },
  disabledButton: {
    opacity: 0.7,
  },
  helperText: {
    marginTop: 10,
    color: colors.subtext,
    fontSize: 12,
    fontFamily: fontType.regular,
  },
  listCard: {
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.card,
    padding: 14,
    marginBottom: 10,
  },
  listImage: {
    width: '100%',
    height: 140,
    borderRadius: 12,
    marginBottom: 10,
  },
  listTitle: {
    fontSize: 15,
    fontFamily: fontType.bold,
    color: colors.text,
  },
  listDetail: {
    marginTop: 4,
    fontSize: 13,
    fontFamily: fontType.regular,
    color: colors.subtext,
    lineHeight: 18,
  },
  itemActions: {
    marginTop: 10,
    flexDirection: 'row',
    gap: 10,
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
});
