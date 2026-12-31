import { FormRoute } from "@/components/form-route";
import { MarketplaceScreen } from "@/features/marketplace/marketplace-screen";
import { ListingForm } from "@/features/marketplace/listing-form";
export default function Page() {
  return (
    <FormRoute
      title="Đăng vật phẩm mới"
      parent="/marketplace"
      background={<MarketplaceScreen />}
    >
      <ListingForm />
    </FormRoute>
  );
}
