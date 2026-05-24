import React, { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Animated, StyleSheet, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { Ionicons } from '@expo/vector-icons';
import { colors, fontType } from './themes';
import HealthTipsScreen from './src/screens/HealthTipsScreen';
import HealMeScreen from './src/screens/HealMeScreen';
import LoginScreen from './src/screens/LoginScreen';
import ManageContentScreen from './src/screens/ManageContentScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import RegisterScreen from './src/screens/RegisterScreen';
import { supabase } from './src/services/supabaseClient';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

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

function TabBarIcon({ focused, activeIcon, inactiveIcon, color, size }) {
  const scale = useRef(new Animated.Value(1)).current;
  const translateY = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    if (focused) {
      Animated.sequence([
        Animated.spring(scale, {
          toValue: 1.18,
          useNativeDriver: false,
          friction: 5,
          tension: 160,
        }),
        Animated.spring(scale, {
          toValue: 1.06,
          useNativeDriver: false,
          friction: 6,
          tension: 150,
        }),
      ]).start();
    } else {
      Animated.spring(scale, {
        toValue: 1,
        useNativeDriver: false,
        friction: 7,
        tension: 140,
      }).start();
    }

    Animated.spring(translateY, {
      toValue: focused ? -3 : 0,
      useNativeDriver: false,
      friction: 7,
      tension: 150,
    }).start();
  }, [focused, scale, translateY]);

  return (
    <Animated.View style={{ transform: [{ scale }, { translateY }] }}>
      <Ionicons name={focused ? activeIcon : inactiveIcon} size={size} color={color} />
    </Animated.View>
  );
}

function HomeTabs() {
  return (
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
            <TabBarIcon
              focused={focused}
              activeIcon={config.icon.active}
              inactiveIcon={config.icon.inactive}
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
  );
}

export default function Router() {
  const [session, setSession] = useState(null);
  const [initializing, setInitializing] = useState(true);

  useEffect(() => {
    let isMounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!isMounted) {
        return;
      }
      setSession(data?.session ?? null);
      setInitializing(false);
    });

    const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      if (isMounted) {
        setSession(nextSession);
      }
    });

    return () => {
      isMounted = false;
      data?.subscription?.unsubscribe();
    };
  }, []);

  if (initializing) {
    return (
      <View style={styles.loadingScreen}>
        <ActivityIndicator size="large" color={colors.primary} />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {session ? (
          <>
            <Stack.Screen name="Main" component={HomeTabs} />
            <Stack.Screen name="Manage" component={ManageContentScreen} />
          </>
        ) : (
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
          </>
        )}
      </Stack.Navigator>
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
  loadingScreen: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.bg,
  },
});
