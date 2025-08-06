import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createStackNavigator } from '@react-navigation/stack';
import Icon from 'react-native-vector-icons/MaterialIcons';
import { COLORS } from '../styles/colors';
import { TYPOGRAPHY } from '../styles/typography';
import HomeScreen from '../screens/main/HomeScreen';
import NearbyPharmacyScreen from '../screens/main/NearbyPharmacyScreen';
import RemindersScreen from '../screens/main/RemindersScreen';
import QuestionsScreen from '../screens/main/QuestionsScreen';
import MessagesScreen from '../screens/main/MessagesScreen';
import CalendarScreen from '../screens/main/CalendarScreen';

const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();

const HomeStack = () => (
  <Stack.Navigator screenOptions={{ headerShown: false }}>
    <Stack.Screen name="HomeMain" component={HomeScreen} />
    <Stack.Screen name="NearbyPharmacy" component={NearbyPharmacyScreen} />
    <Stack.Screen name="Questions" component={QuestionsScreen} />
    <Stack.Screen name="Reminders" component={RemindersScreen} />
    <Stack.Screen name="Messages" component={MessagesScreen} />
    <Stack.Screen name="Calendar" component={CalendarScreen} />
  </Stack.Navigator>
);

const MainNavigator = () => {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          switch (route.name) {
            case 'Home':
              iconName = 'home';
              break;
            case 'Calendar':
              iconName = 'event';
              break;
            case 'Files':
              iconName = 'folder';
              break;
            case 'Chat':
              iconName = 'chat';
              break;
            default:
              iconName = 'home';
          }

          return <Icon name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: "#47C2C4",
        tabBarInactiveTintColor: "#3C3B3B",
        tabBarStyle: {
          backgroundColor: "#D9D9D9",
          elevation: 8,
          shadowOffset: { width: 0, height: -2 },
          shadowOpacity: 0.1,
          shadowRadius: 4,
          borderTopWidth: 0,
          height: 70,
          paddingBottom: 12,
          paddingTop: 8,
          borderRadius: 20,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: '500',
        },
        headerShown: false,
      })}>
      <Tab.Screen name="Home" component={HomeStack} />
      <Tab.Screen name="Calendar" component={CalendarScreen} />
      <Tab.Screen name="Files" component={RemindersScreen} />
      <Tab.Screen name="Chat" component={NearbyPharmacyScreen} />
    </Tab.Navigator>
  );
};

export default MainNavigator;
