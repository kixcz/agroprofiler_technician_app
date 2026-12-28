import CustomTabBar from '@/components/ui/CustomTabBar';
import { OfflineBanner } from '@/components/ui/OfflineBanner';
import Sidebar from '@/components/ui/Sidebar';
import { useAuth } from '@/lib/auth/useAuth';
import { SidebarProvider } from '@/lib/SidebarContext';
import { CommonActions } from '@react-navigation/native';
import { Tabs, useNavigation } from 'expo-router';
import React, { useEffect } from 'react';
import { View } from 'react-native';

export default function DashboardLayout() {
  const { isAuthenticated, isLoading } = useAuth();
  const navigation = useNavigation();

  // Immediately reset root Stack to app/index.tsx (Login) whenever user logs out
  useEffect(() => {
    if (!isLoading && !isAuthenticated) {
      const rootNav = navigation.getParent() ?? navigation;
      rootNav.dispatch(
        CommonActions.reset({
          index: 0,
          routes: [{ name: 'index' }],
        })
      );
    }
  }, [isAuthenticated, isLoading, navigation]);

  return (
    <SidebarProvider>
      <View style={{ flex: 1 }}>
        <OfflineBanner />
        <Tabs
          tabBar={(props) => <CustomTabBar {...props} />}
          screenOptions={{ headerShown: false }}
        >
          {/* ── BOTTOM NAV: 5 items (L→R: Home, Farmers, Scan-FAB, Activities, Profile) ── */}
          <Tabs.Screen name="index" options={{ title: 'Home' }} />
          <Tabs.Screen name="farmers" options={{ title: 'Farmers' }} />
          <Tabs.Screen name="scan" options={{ title: 'Scan' }} />
          <Tabs.Screen name="activities" options={{ title: 'Activities' }} />
          <Tabs.Screen name="profile" options={{ title: 'Profile' }} />

          {/* ── SIDEBAR-ACCESSIBLE (hidden from tab bar) ── */}
          <Tabs.Screen name="register-farmer" options={{ tabBarButton: () => null }} />
          <Tabs.Screen name="record-damage" options={{ tabBarButton: () => null }} />
          <Tabs.Screen name="distribute" options={{ tabBarButton: () => null }} />
          <Tabs.Screen name="crop-monitoring" options={{ tabBarButton: () => null }} />
          <Tabs.Screen name="farms" options={{ tabBarButton: () => null }} />
          <Tabs.Screen name="trash" options={{ tabBarButton: () => null }} />
          <Tabs.Screen name="tasks" options={{ tabBarButton: () => null }} />
          <Tabs.Screen name="technician-reports" options={{ tabBarButton: () => null }} />
          <Tabs.Screen name="calendar" options={{ tabBarButton: () => null }} />
          <Tabs.Screen name="points" options={{ tabBarButton: () => null }} />

          {/* ── SUPER ADMIN MODULES (hidden from tab bar) ── */}
          <Tabs.Screen name="sa-crop-library" options={{ tabBarButton: () => null }} />
          <Tabs.Screen name="sa-programs-config" options={{ tabBarButton: () => null }} />
          <Tabs.Screen name="sa-field-config" options={{ tabBarButton: () => null }} />
          <Tabs.Screen name="sa-infrastructure" options={{ tabBarButton: () => null }} />
          <Tabs.Screen name="sa-privileges" options={{ tabBarButton: () => null }} />
          <Tabs.Screen name="sa-auditing" options={{ tabBarButton: () => null }} />

          {/* ── PUSH-ONLY SCREENS ── */}
          <Tabs.Screen name="farmer-profile" options={{ tabBarButton: () => null }} />
          <Tabs.Screen name="add-farm" options={{ tabBarButton: () => null }} />
          <Tabs.Screen name="farm-details" options={{ tabBarButton: () => null }} />
        </Tabs>

        {/* Global retractable sidebar overlay */}
        <Sidebar />
      </View>
    </SidebarProvider>
  );
}
