import React from 'react';
import { StyleSheet } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { colors, fontType } from './themes';
import HealthTipsScreen from './src/screens/HealthTipsScreen';
import HealMeScreen from './src/screens/HealMeScreen';
import ProfileScreen from './src/screens/ProfileScreen';

const Tab = createBottomTabNavigator();

const tabConfig = {
  HealMe: {
    label: 'Direktori',
    icon: {
      active: 'medkit',
      inactive: 'medkit-outline',
    },
  },
  Tips: {
    label: 'Tips',
    icon: {
      active: 'bulb',
      inactive: 'bulb-outline',
    },
  },
  Profile: {
    label: 'Profil',
    icon: {
      active: 'person',
      inactive: 'person-outline',
    },
  },
};

export default function App() {
  return (
    <NavigationContainer>
      <Tab.Navigator
        screenOptions={({ route }) => {
          const config = tabConfig[route.name];

          return {
            headerShown: false,
            tabBarHideOnKeyboard: true,
            tabBarActiveTintColor: colors.primary,
            tabBarInactiveTintColor: colors.subtext,
            tabBarStyle: styles.tabBar,
            tabBarLabelStyle: styles.tabBarLabel,
            tabBarLabel: config.label,
            tabBarIcon: ({ focused, color, size }) => (
              <Ionicons
                name={focused ? config.icon.active : config.icon.inactive}
                size={size}
                color={color}
              />
            ),
          };
        }}
      >
        <Tab.Screen name="HealMe" component={HealMeScreen} />
        <Tab.Screen name="Tips" component={HealthTipsScreen} />
        <Tab.Screen name="Profile" component={ProfileScreen} />
      </Tab.Navigator>
    </NavigationContainer>
  );
}

const styles = StyleSheet.create({
  tabBar: {
    height: 72,
    paddingTop: 6,
    paddingBottom: 10,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.card,
  },
  tabBarLabel: {
    fontFamily: fontType.medium,
    fontSize: 12,
  },
});
