import type { ReactNode } from "react";
import { ProfileScreen } from "@/features/profile/profile-screen";

export default function ProfileLayout({ children }: { children: ReactNode }) {
  return <ProfileScreen>{children}</ProfileScreen>;
}
