import { ChangePasswordForm } from "@/features/auth/auth-forms";
import { FormRoute } from "@/components/form-route";
import { ProfileScreen } from "@/features/profile/profile-screen";

export default function Page() {
  return (
    <FormRoute
      title="Đổi mật khẩu"
      parent="/profile"
      background={<ProfileScreen />}
    >
      <ChangePasswordForm />
    </FormRoute>
  );
}
