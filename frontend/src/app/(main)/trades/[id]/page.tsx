import { TradeDetail } from "@/features/trades/trade-detail";
export default async function Page({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <TradeDetail id={id} />;
}
