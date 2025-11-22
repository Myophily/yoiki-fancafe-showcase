import React from 'react';
import { Metadata } from 'next';
import { NotificationsList } from '@/components/notifications';
import Layout from '@/components/layout/Layout';

export const metadata: Metadata = {
  title: '알림 센터 - 가요이 팬카페',
  description: '실시간 알림을 확인하고 관리하세요',
};

export default function NotificationsPage() {
  return (
    <Layout>
      <div className="min-h-screen bg-gradient-to-br from-cream-50 via-peach-50 to-rose-50 px-2 sm:px-4">
        <NotificationsList />
      </div>
    </Layout>
  );
}