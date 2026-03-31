import React from 'react';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { colors, fontType } from '../../themes';

export default function QuickActionButton({ title, emoji, onPress }) {
  return (
    <TouchableOpacity style={styles.button} onPress={onPress} activeOpacity={0.85}>
      <View style={styles.emojiWrap}>
        <Text style={styles.emoji}>{emoji}</Text>
      </View>
      <Text style={styles.title}>{title}</Text>
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  button: {
    width: 132,
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 12,
    marginRight: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  emojiWrap: {
    width: 34,
    height: 34,
    borderRadius: 17,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.bg,
    marginBottom: 8,
  },
  emoji: {
    fontSize: 18,
  },
  title: {
    color: colors.text,
    fontSize: 13,
    lineHeight: 18,
    fontFamily: fontType.medium,
  },
});
