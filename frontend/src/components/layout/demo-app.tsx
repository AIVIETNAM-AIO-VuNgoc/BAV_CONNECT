'use client';
import { useDemoApp } from '@/hooks/use-demo-app';
import { Empty } from '@/components/ui/demo-ui';
import { HomeScreen } from '@/features/home/home-screen';
import { MarketplaceScreen } from '@/features/marketplace/marketplace-screen';
import { ProductDetailScreen } from '@/features/marketplace/product-detail-screen';
import { CommunityScreen } from '@/features/community/community-screen';
import { MatchingScreen } from '@/features/matching/matching-screen';
import { MessagingScreen } from '@/features/messaging/messaging-screen';
import { AuthScreen } from '@/features/auth/auth-screen';
import { DashboardScreen } from '@/features/dashboard/dashboard-screen';
import { AdminScreen } from '@/features/admin/admin-screen';
import { NotificationsScreen } from '@/features/notifications/notifications-screen';
import { SiteHeader } from '@/components/layout/site-header';
import { SiteFooter } from '@/components/layout/site-footer';
import { DemoOverlays } from '@/components/layout/demo-overlays';

export function DemoApp() {
  const state = useDemoApp();
  const { route } = state;
  return (
    <div className="app">
      <SiteHeader state={state} />
      <main className="main">
        <HomeScreen state={state} />
        <MarketplaceScreen state={state} />
        <ProductDetailScreen state={state} />
        <CommunityScreen state={state} />
        <MatchingScreen state={state} />
        <MessagingScreen state={state} />
        <AuthScreen state={state} />
        <DashboardScreen state={state} />
        <AdminScreen state={state} />
        <NotificationsScreen state={state} />
        {![
          'home',
          'marketplace',
          'exchange',
          'favorites',
          'community',
          'matches',
          'messages',
          'login',
          'dashboard',
          'admin',
          'notifications',
        ].includes(route) &&
          !route.startsWith('product/') && (
            <Empty title="Trang không tồn tại" sub="Chọn mục trên menu để tiếp tục." />
          )}
      </main>
      <SiteFooter state={state} />
      <DemoOverlays state={state} />
    </div>
  );
}
