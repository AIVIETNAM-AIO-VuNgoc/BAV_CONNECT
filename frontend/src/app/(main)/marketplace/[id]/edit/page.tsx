import { EditRecordScreen } from "@/components/edit-record-screen";
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <EditRecordScreen id={id} entity="listing" />;
}
