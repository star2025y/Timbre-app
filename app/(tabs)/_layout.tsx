import { MaterialIcons } from '@expo/vector-icons';
import { Tabs } from "expo-router";

export default function TabsLayout() {
  return (
    <Tabs
      screenOptions={{
        headerShown: false,
        tabBarActiveTintColor: "#ff4d4d",
        tabBarInactiveTintColor: "#ccc",
        tabBarStyle: { backgroundColor: "#111" },
      }}
    >
     
      <Tabs.Screen 
        name="index" 
        options={{
          title: "Activar",
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons name="notifications-active" color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen 
        name="horarios" 
        options={{
          title: "Horarios",
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons name="schedule" color={color} size={size} />
          ),
        }}
      />
      <Tabs.Screen 
        name="config" 
        options={{
          title: "Configuración",
          tabBarIcon: ({ color, size }) => (
            <MaterialIcons name="settings" color={color} size={size} />
          ),
        }}
      />
    </Tabs>
  );
}
