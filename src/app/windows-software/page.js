import CategoryCatalogView from "@/components/catalog/CategoryCatalogView";

export const metadata = {
  title: "Windows Software & Desktop Utilities | GY HUB",
  description: "Standalone Windows desktop software including GY Object Remover and GY App Tester Pro.",
};

export default function WindowsSoftwarePage() {
  return (
    <CategoryCatalogView
      categorySlug="windows-software"
      badgeText="Desktop Performance Suite"
      title="Standalone"
      highlight="Windows Software"
      subtitle="Native desktop executables built for offline privacy, developer auditing, and studio-grade speed."
    />
  );
}