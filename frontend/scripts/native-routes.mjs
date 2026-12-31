import fs from 'node:fs';
import path from 'node:path';

function write(name, content) {
  const filename=path.join('frontend/src/app',name);
  fs.mkdirSync(path.dirname(filename),{recursive:true});
  fs.writeFileSync(filename,content+'\n');
}
write('(main)/layout.tsx',`import { MainShell } from '@/components/main-shell';
export default function MainLayout({children}: {children: React.ReactNode}) { return <MainShell>{children}</MainShell>; }`);
write('(auth)/layout.tsx',`import { AuthShell } from '@/features/auth/auth-shell';
export default function AuthLayout({children}: {children: React.ReactNode}) { return <AuthShell>{children}</AuthShell>; }`);
write('admin/layout.tsx',`import { AdminShell } from '@/features/admin/admin-shell';
export default function AdminLayout({children}: {children: React.ReactNode}) { return <AdminShell>{children}</AdminShell>; }`);
for (const [route,feature,name,props] of [
  ['','feed/home-screen','HomeScreen',''],['feed','feed/feed-screen','FeedScreen',''],
  ['marketplace/new','marketplace/listing-form','ListingForm',''],
  ['posts/new','feed/feed-screen','PostForm',''],['groups','groups/groups-screen','GroupsScreen',''],['groups/new','groups/groups-screen','GroupForm',''],
  ['messages','chat/chat-screen','ChatScreen',''],['matching','trades/trades-screen','MatchingScreen',''],['notifications','notifications/notifications-screen','NotificationsScreen',''],
  ['profile','profile/profile-screen','ProfileScreen',''],['profile/edit','profile/profile-form','ProfileForm',''],['profile/security','profile/profile-screen','SecurityScreen',''],['profile/badges','profile/profile-screen','BadgesScreen',''],
  ['profile/items','marketplace/marketplace-screen','MarketplaceScreen','own'],['profile/posts','feed/feed-screen','FeedScreen','own'],['favorites','marketplace/marketplace-screen','MarketplaceScreen','saved'],
  ['trades','trades/trades-screen','TradesScreen',''],['about','about/about-screen','AboutScreen',''],['terms','terms/terms-screen','TermsScreen',''],
]) write(`(main)/${route?route+'/':''}page.tsx`,`import { ${name} } from '@/features/${feature}';
export default function Page() { return <${name} ${props} />; }`);
for (const [route,name] of [['login','LoginForm'],['register','RegisterForm'],['forgot-password','ForgotPasswordForm'],['verify-email','VerifyEmailForm'],['reset-password','ResetPasswordForm'],['change-password','ChangePasswordForm'],['google','GoogleAuth'],['demo-access','CampusAccess']]) {
  write(`(auth)/${route}/page.tsx`,`import { ${name} } from '@/features/auth/auth-forms';
export default function Page() { return <${name} />; }`);
}
write('(main)/marketplace/page.tsx',`import { MarketplaceScreen } from '@/features/marketplace/marketplace-screen';
export default async function Page({searchParams}: {searchParams: Promise<{type?:string}>}) {
  const query=await searchParams;
  const type=['SALE','EXCHANGE','GIVEAWAY'].includes(query.type || '') ? query.type : 'ALL';
  return <MarketplaceScreen key={type} initialType={type} />;
}`);
for (const [route,feature,name,prop] of [
  ['marketplace/[id]','marketplace/listing-detail','ListingDetail','id'],
  ['posts/[id]','feed/post-detail','PostDetail','id'],
  ['groups/[id]','groups/group-detail','GroupDetail','id'],
  ['profiles/[id]','profile/profile-screen','ProfileScreen','userId'],
  ['messages/[id]','chat/chat-screen','ChatScreen','conversationId'],
  ['trades/[id]','trades/trade-detail','TradeDetail','id'],
]) write(`(main)/${route}/page.tsx`,`import { ${name} } from '@/features/${feature}';
export default async function Page({params}: {params: Promise<{id:string}>}) {
  const {id}=await params;
  return <${name} ${prop}={id} />;
}`);
for (const [route,title] of [['marketplace/[id]/edit','Chỉnh sửa vật phẩm'],['posts/[id]/edit','Chỉnh sửa bài viết']]) {
  write(`(main)/${route}/page.tsx`,`import { EditRecordScreen } from '@/components/edit-record-screen';
export default async function Page({params}: {params: Promise<{id:string}>}) {
  const {id}=await params;
  return <EditRecordScreen id={id} title=${JSON.stringify(title)} />;
}`);
}
write('admin/page.tsx',`import { AdminOverview } from '@/features/admin/admin-screens';
export default function Page() { return <AdminOverview />; }`);
write('admin/settings/page.tsx',`import { AdminSettings } from '@/features/admin/admin-screens';
export default function Page() { return <AdminSettings />; }`);
for (const module of ['users','listings','community','social','comments','transactions','reports','categories','audit']) write(`admin/${module}/page.tsx`,`import { AdminTableScreen } from '@/features/admin/admin-screens';
export default function Page() { return <AdminTableScreen module="${module}" />; }`);
for (const [route,code] of [['offline','offline'],['forbidden','403'],['system-error','500']]) write(`(main)/${route}/page.tsx`,`import { StatusScreen } from '@/components/status-screen';
export default function Page() { return <StatusScreen code="${code}" />; }`);
write('not-found.tsx',`import { StatusScreen } from '@/components/status-screen';
export default function NotFound() { return <main className="wrap"><StatusScreen code="404" /></main>; }`);
console.log('Created independent App Router pages from the V59 route inventory.');
