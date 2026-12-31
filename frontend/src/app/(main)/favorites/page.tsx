import { PageHead } from "@/components/ui";
import { RecordBoard } from "@/features/trades/record-board";
export default function Page() {
  return (
    <>
      <PageHead
        title="Vật phẩm đã lưu"
        subtitle="Khám phá vật phẩm từ cộng đồng sinh viên."
      />
      <RecordBoard mode="saved" />
    </>
  );
}
