import { Ionicons } from '@expo/vector-icons';
import { Drawer } from 'expo-router/drawer';

import { CustomDrawerContent } from '@/components/CustomDrawerContent';

const DrawerLayout = () => {
  return (
    <Drawer
      initialRouteName="(tabs)"
      drawerContent={(props) => <CustomDrawerContent {...props} />}
      screenOptions={{
        headerShown: false,
        swipeEdgeWidth: 24,
        drawerStyle: {
          width: '82%',
          backgroundColor: '#FAF9F6',
        },
      }}>
      <Drawer.Screen
        name="(tabs)"
        options={{
          headerShown: false,
          drawerLabel: 'Workspace',
          drawerIcon: ({ size, color }) => (
            <Ionicons name="home-outline" size={size} color={color} />
          ),
        }}
      />
      <Drawer.Screen
        name="learning"
        options={{
          headerShown: false,
          drawerLabel: 'Learning',
          drawerIcon: ({ size, color }) => (
            <Ionicons name="school-outline" size={size} color={color} />
          ),
        }}
      />
      <Drawer.Screen
        name="new"
        options={{
          headerShown: false,
          drawerLabel: 'New from Scratch',
          drawerIcon: ({ size, color }) => (
            <Ionicons name="add-circle-outline" size={size} color={color} />
          ),
        }}
      />
      <Drawer.Screen
        name="index"
        options={{
          drawerItemStyle: { display: 'none' },
        }}
      />
    </Drawer>
  );
};

export default DrawerLayout;
