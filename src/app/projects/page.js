import CategoryCatalogView from "@/components/catalog/CategoryCatalogView";

export const metadata = {
  title: "All Projects & Software | GY HUB",
  description:
    "Explore all standalone Windows software, Android apps, AI tools, and creator resources built in the GY HUB ecosystem.",
};

export default function AllProjectsPage() {
  return (
    <CategoryCatalogView
      badgeText="Official GY HUB Marketplace"
      title="All Software, Apps &"
      highlight="AI Tools"
      subtitle="Every tool in the GY HUB ecosystem is engineered for speed, privacy, and real-world productivity—available with instant free editions or lifetime Pro unlocks."
    />
  );
}