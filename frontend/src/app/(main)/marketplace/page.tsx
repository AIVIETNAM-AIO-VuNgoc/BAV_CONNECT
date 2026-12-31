import { MarketplaceScreen } from "@/features/marketplace/marketplace-screen";
export default async function Page({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const query = await searchParams;
  const value = (name: string) =>
    typeof query[name] === "string" ? query[name] : "";
  return (
    <MarketplaceScreen
      key={JSON.stringify(query)}
      initialQuery={value("q")}
      initialType={value("type")}
      initialCategory={value("category")}
      initialCondition={value("condition")}
      initialSort={value("sort")}
      initialPrice={value("price")}
    />
  );
}
