import { ProfileScreen } from "@/features/profile/profile-screen";
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ProfileScreen userId={id} />;
}
