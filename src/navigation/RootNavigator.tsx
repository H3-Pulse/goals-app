import React from 'react';
import { Text } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { useApp } from '@/context/AppContext';
import { OnboardingScreen } from '@/screens/OnboardingScreen';
import { TodayScreen } from '@/screens/TodayScreen';
import { CalendarScreen } from '@/screens/CalendarScreen';
import { RoutineProjectsScreen } from '@/screens/RoutineProjectsScreen';
import { DashboardScreen } from '@/screens/DashboardScreen';
import { CreateTaskScreen } from '@/screens/CreateTaskScreen';
import { TaskDetailsScreen } from '@/screens/TaskDetailsScreen';
import { colors } from '@/theme';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

const TAB_ICONS: Record<string, string> = {
  Sot: '🏠',
  Kalendar: '📅',
  Rutina: '⚙️',
  Dashboard: '📊',
};

function Tabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.textPrimary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: { backgroundColor: colors.card, borderTopColor: colors.border },
        tabBarIcon: () => <Text style={{ fontSize: 20 }}>{TAB_ICONS[route.name]}</Text>,
      })}
    >
      <Tab.Screen name="Sot" component={TodayScreen} />
      <Tab.Screen name="Kalendar" component={CalendarScreen} />
      <Tab.Screen name="Rutina" component={RoutineProjectsScreen} />
      <Tab.Screen name="Dashboard" component={DashboardScreen} />
    </Tab.Navigator>
  );
}

export function RootNavigator() {
  const { state, loaded } = useApp();

  if (!loaded) return null;

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!state.onboardingDone ? (
          <Stack.Screen name="Onboarding" component={OnboardingScreen} />
        ) : (
          <>
            <Stack.Screen name="Tabs" component={Tabs} />
            <Stack.Screen name="CreateTask" component={CreateTaskScreen} options={{ presentation: 'modal' }} />
            <Stack.Screen name="TaskDetails" component={TaskDetailsScreen} options={{ presentation: 'modal' }} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
