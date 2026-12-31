import { FormRoute } from "@/components/form-route";
import { GroupsScreen } from "@/features/groups/groups-screen";
import { GroupForm } from "@/features/groups/groups-screen";
export default function Page() {
  return (
    <FormRoute
      title="Tạo nhóm cộng đồng"
      parent="/groups"
      background={<GroupsScreen />}
    >
      <GroupForm />
    </FormRoute>
  );
}
