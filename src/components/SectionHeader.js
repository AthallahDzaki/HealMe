import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { colors, fontType } from '../../themes';

export default function SectionHeader({ title, subtitle }) {
  return (
    <View style={styles.wrapper}>
      <View>
        <Text style={styles.title}>{title}</Text>
        {!!subtitle && <Text style={styles.subtitle}>{subtitle}</Text>}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    marginTop: 20,
    marginBottom: 10,
  },
  title: {
    fontFamily: fontType.bold,
    fontSize: 18,
    color: colors.text,
  },
  subtitle: {
    marginTop: 4,
    color: colors.subtext,
    fontSize: 13,
    fontFamily: fontType.regular,
  },
});
