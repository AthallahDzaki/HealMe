import React, { useEffect, useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { FlatList, Image, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { colors, fontType } from '../../themes';
import SectionHeader from '../components/SectionHeader';
import { healthTipsHighlight } from '../shared/data';

const API_BASE = 'https://6a0419782afe8349b4b5dce7.mockapi.io/';
const TIPS_ENDPOINT = `${API_BASE}/healthTips`;

const emptyForm = {
  category: '',
  title: '',
  detail: '',
  imageUrl: '',
};

export default function HealthTipsScreen() {
  const [tips, setTips] = useState([]);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState('');
  const [formMessage, setFormMessage] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const fetchTips = async () => {
    setLoading(true);
    setErrorMessage('');
    try {
      const response = await fetch(TIPS_ENDPOINT);
      const data = await response.json();
      setTips(Array.isArray(data) ? data : []);
    } catch (error) {
      setErrorMessage('Gagal memuat tips kesehatan.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTips();
  }, []);

  const resetForm = () => {
    setForm(emptyForm);
    setEditingId(null);
  };

  const handleSubmit = async () => {
    if (!form.title.trim()) {
      setFormMessage('Judul tips wajib diisi.');
      return;
    }

    setIsSaving(true);
    setFormMessage('');
    try {
      const payload = {
        category: form.category.trim(),
        title: form.title.trim(),
        detail: form.detail.trim(),
        imageUrl: form.imageUrl.trim(),
      };

      if (editingId) {
        const response = await fetch(`${TIPS_ENDPOINT}/${editingId}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const updated = await response.json();
        setTips((current) => current.map((item) => (item.id === editingId ? updated : item)));
        setFormMessage('Perubahan tersimpan.');
      } else {
        const response = await fetch(TIPS_ENDPOINT, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const created = await response.json();
        setTips((current) => [created, ...current]);
        setFormMessage('Tips baru ditambahkan.');
      }

      resetForm();
    } catch (error) {
      setFormMessage('Gagal menyimpan tips.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleEdit = (item) => {
    setEditingId(item.id);
    setForm({
      category: item?.category || '',
      title: item?.title || '',
      detail: item?.detail || '',
      imageUrl: item?.imageUrl || '',
    });
    setFormMessage('');
  };

  const handleDelete = async (id) => {
    setIsSaving(true);
    setFormMessage('');
    try {
      await fetch(`${TIPS_ENDPOINT}/${id}`, { method: 'DELETE' });
      setTips((current) => current.filter((item) => item.id !== id));
    } catch (error) {
      setFormMessage('Gagal menghapus tips.');
    } finally {
      setIsSaving(false);
    }
  };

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

            <SectionHeader title="Kelola Tips" subtitle="CRUD tips kesehatan (tanpa auth)" />
            <View style={styles.formCard}>
              <Text style={styles.fieldLabel}>Kategori</Text>
              <TextInput
                style={styles.fieldInput}
                placeholder="Contoh: Hidrasi"
                value={form.category}
                onChangeText={(value) => setForm((current) => ({ ...current, category: value }))}
              />

              <Text style={styles.fieldLabel}>Judul</Text>
              <TextInput
                style={styles.fieldInput}
                placeholder="Judul tips"
                value={form.title}
                onChangeText={(value) => setForm((current) => ({ ...current, title: value }))}
              />

              <Text style={styles.fieldLabel}>Detail</Text>
              <TextInput
                style={styles.fieldInput}
                placeholder="Isi detail tips"
                value={form.detail}
                onChangeText={(value) => setForm((current) => ({ ...current, detail: value }))}
              />

              <Text style={styles.fieldLabel}>Image URL</Text>
              <TextInput
                style={styles.fieldInput}
                placeholder="https://..."
                value={form.imageUrl}
                onChangeText={(value) => setForm((current) => ({ ...current, imageUrl: value }))}
                autoCapitalize="none"
              />

              <View style={styles.formActions}>
                <TouchableOpacity
                  style={[styles.primaryButton, isSaving && styles.disabledButton]}
                  onPress={handleSubmit}
                  disabled={isSaving}
                >
                  <Text style={styles.primaryButtonText}>
                    {editingId ? 'Update Tips' : 'Tambah Tips'}
                  </Text>
                </TouchableOpacity>
                {editingId && (
                  <TouchableOpacity
                    style={styles.secondaryButton}
                    onPress={() => {
                      resetForm();
                      setFormMessage('');
                    }}
                  >
                    <Text style={styles.secondaryButtonText}>Batal</Text>
                  </TouchableOpacity>
                )}
              </View>

              {!!formMessage && <Text style={styles.helperText}>{formMessage}</Text>}
              {!!errorMessage && <Text style={styles.helperText}>{errorMessage}</Text>}
            </View>

            <SectionHeader title="Daftar Tips" subtitle="Simpan tips yang ingin kamu praktikkan" />
            {loading && <Text style={styles.helperText}>Memuat data...</Text>}
          </View>
        }
        renderItem={({ item }) => (
          <View style={styles.tipCard}>
            {!!item.imageUrl && <Image style={styles.tipImage} source={{ uri: item.imageUrl }} />}
            <Text style={styles.tipCategory}>{item.category}</Text>
            <Text style={styles.tipTitle}>{item.title}</Text>
            <Text style={styles.tipDetail}>{item.detail}</Text>
            <View style={styles.itemActions}>
              <TouchableOpacity style={styles.secondaryButton} onPress={() => handleEdit(item)}>
                <Text style={styles.secondaryButtonText}>Edit</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.deleteButton, isSaving && styles.disabledButton]}
                onPress={() => handleDelete(item.id)}
                disabled={isSaving}
              >
                <Text style={styles.deleteButtonText}>Hapus</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
        ListEmptyComponent={
          <View style={styles.emptyCard}>
            <Text style={styles.emptyTitle}>Belum ada tips</Text>
            <Text style={styles.emptyText}>Tambahkan tips baru lewat form di atas.</Text>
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
  formActions: {
    marginTop: 14,
    gap: 10,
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
  itemActions: {
    marginTop: 10,
    flexDirection: 'row',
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
