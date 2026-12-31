import { FormRoute } from "@/components/form-route";
import { RecordBoard } from "@/features/trades/record-board";
import { SecurityScreen } from "@/features/profile/profile-screen";
export default function Page() {
  return (
    <FormRoute
      title="Bảo mật tài khoản"
      parent="/profile"
      background={<RecordBoard mode="own" />}
    >
      <SecurityScreen />
    </FormRoute>
  );
}
