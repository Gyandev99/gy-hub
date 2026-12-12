import CategoryCatalogView from "@/components/catalog/CategoryCatalogView";

export const metadata = {
  title: "Android Apps & Privacy Shields | GY HUB",
  description: "Privacy-first Android applications including StrictLock Privacy Guard.",
};

export default function AndroidAppsPage() {
  return (
    <CategoryCatalogView
      categorySlug="android-apps"
      badgeText="Mobile Ecosystem"
      title="Android Apps &"
      highlight="Privacy Tools"
      subtitle="Distraction-free focus shields, device lockers, and lightweight utilities built for Android."
    />
  );
}