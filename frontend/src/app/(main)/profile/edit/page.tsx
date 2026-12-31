import { FormRoute } from "@/components/form-route";
import { RecordBoard } from "@/features/trades/record-board";
import { ProfileForm } from "@/features/profile/profile-form";
export default function Page() {
  return (
    <FormRoute
      title="Chỉnh sửa hồ sơ"
      parent="/profile"
      background={<RecordBoard mode="own" />}
    >
      <ProfileForm />
    </FormRoute>
  );
}
