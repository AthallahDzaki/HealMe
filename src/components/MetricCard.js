import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, fontType } from '../../themes';

export default function MetricCard({ label, value, unit, hint }) {
  return (
    <View style={styles.card}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.valueRow}>
        <Text style={styles.value}>{value}</Text>
        <Text style={styles.unit}>{unit}</Text>
      </View>
      <Text style={styles.hint}>{hint}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flex: 1,
    minWidth: 145,
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 14,
    borderWidth: 1,
    borderColor: colors.border,
  },
  label: {
    color: colors.subtext,
    fontFamily: fontType.regular,
    fontSize: 12,
  },
  valueRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    marginTop: 4,
    marginBottom: 8,
  },
  value: {
    color: colors.text,
    fontSize: 24,
    fontFamily: fontType.bold,
  },
  unit: {
    marginLeft: 4,
    marginBottom: 3,
    color: colors.subtext,
    fontSize: 12,
    fontFamily: fontType.regular,
  },
  hint: {
    color: colors.success,
    fontSize: 12,
    fontFamily: fontType.medium,
  },
});
