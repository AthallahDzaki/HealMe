import React from 'react';
import { Pressable, StyleSheet, Text, useWindowDimensions, View } from 'react-native';
import { colors, fontType } from '../../themes';

export default function ResponsiveNavbar({ items, activeKey, onTabPress }) {
  const { width } = useWindowDimensions();
  const isCompact = width < 360;
  const isWide = width >= 720;

  return (
    <View style={[styles.navbar, isWide && styles.navbarWide]}>
      {items.map((item) => {
        const isActive = item.key === activeKey;

        return (
          <Pressable
            key={item.key}
            style={[
              styles.tabButton,
              isCompact && styles.tabButtonCompact,
              isWide && styles.tabButtonWide,
              isActive && styles.tabButtonActive,
            ]}
            onPress={() => onTabPress(item.key)}
          >
            <Text style={[styles.tabIndex, isActive && styles.tabIndexActive]}>{item.badge}</Text>
            <Text
              numberOfLines={1}
              style={[
                styles.tabLabel,
                isCompact && styles.tabLabelCompact,
                isActive && styles.tabLabelActive,
              ]}
            >
              {isCompact ? item.shortLabel : item.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  navbar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 12,
    paddingTop: 10,
    paddingBottom: 12,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: colors.border,
  },
  navbarWide: {
    alignSelf: 'center',
    width: '100%',
    maxWidth: 900,
    paddingHorizontal: 18,
  },
  tabButton: {
    flex: 1,
    minHeight: 54,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: '#E9F0EE',
    backgroundColor: '#F9FBFB',
    alignItems: 'center',
    justifyContent: 'center',
    marginHorizontal: 4,
  },
  tabButtonCompact: {
    minHeight: 50,
  },
  tabButtonWide: {
    maxWidth: 280,
  },
  tabButtonActive: {
    borderColor: colors.primary,
    backgroundColor: '#E5F4F1',
  },
  tabIndex: {
    color: colors.subtext,
    fontFamily: fontType.medium,
    fontSize: 11,
  },
  tabIndexActive: {
    color: colors.primary,
  },
  tabLabel: {
    marginTop: 2,
    color: colors.subtext,
    fontFamily: fontType.medium,
    fontSize: 13,
  },
  tabLabelCompact: {
    fontSize: 12,
  },
  tabLabelActive: {
    color: colors.primary,
    fontFamily: fontType.bold,
  },
});
