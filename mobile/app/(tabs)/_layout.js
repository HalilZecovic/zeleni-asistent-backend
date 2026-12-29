import { Tabs } from 'expo-router';
import { Text } from 'react-native';
import { colors } from '../../src/theme';

const icons = {
  index: ['⌂', 'Početna'],
  plants: ['♧', 'Biljke'],
  assistant: ['✳', 'AI savjetnik'],
  profile: ['○', 'Profil']
};

export default function TabLayout() {
  return (
    <Tabs
      screenOptions={({ route }) => {
        const [icon, label] = icons[route.name] || ['•', route.name];
        return {
          headerShown: false,
          tabBarActiveTintColor: colors.green,
          tabBarInactiveTintColor: colors.muted,
          tabBarLabel: label,
          tabBarIcon: ({ color }) => <Text style={{ color, fontSize: 22, fontWeight: '700' }}>{icon}</Text>,
          tabBarStyle: {
            height: 66,
            paddingTop: 7,
            paddingBottom: 8,
            backgroundColor: colors.paper,
            borderTopColor: colors.line
          },
          tabBarLabelStyle: { fontSize: 10, fontWeight: '700' }
        };
      }}
    >
      <Tabs.Screen name="index" />
      <Tabs.Screen name="plants" />
      <Tabs.Screen name="assistant" />
      <Tabs.Screen name="profile" />
    </Tabs>
  );
}
