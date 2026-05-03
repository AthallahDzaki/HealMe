import React, { useMemo, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { colors } from './themes';
import ResponsiveNavbar from './src/components/ResponsiveNavbar';
import HealthTipsScreen from './src/screens/HealthTipsScreen';
import HealMeScreen from './src/screens/HealMeScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import { navItems } from './src/shared/data';

export default function App() {
  const [activeScreen, setActiveScreen] = useState('healme');

  const ActiveScreen = useMemo(() => {
    switch (activeScreen) {
      case 'tips':
        return HealthTipsScreen;
      case 'profile':
        return ProfileScreen;
      case 'healme':
      default:
        return HealMeScreen;
    }
  }, [activeScreen]);

  return (
    <View style={styles.appContainer}>
      <View style={styles.contentWrap}>
        <ActiveScreen />
      </View>
      <ResponsiveNavbar items={navItems} activeKey={activeScreen} onTabPress={setActiveScreen} />
    </View>
  );
}
const styles = StyleSheet.create({
  appContainer: {
    flex: 1,
    backgroundColor: colors.bg,
  },
  contentWrap: {
    flex: 1,
  },
});
