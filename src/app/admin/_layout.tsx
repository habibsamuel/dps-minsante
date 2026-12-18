import { Stack } from 'expo-router';

import { AdminDashboardShell } from '@/components/dashboard/AdminDashboardShell';

export default function AdminLayout() {
  return (
    <AdminDashboardShell>
      <Stack screenOptions={{ headerShown: false }} />
    </AdminDashboardShell>
  );
}