import CategoryCatalogView from "@/components/catalog/CategoryCatalogView";

export const metadata = {
  title: "AI Tools & Smart Automation | GY HUB",
  description: "Next-generation AI utilities and creative workflows on GY HUB.",
};

export default function AiToolsPage() {
  return (
    <CategoryCatalogView
      categorySlug="ai-tools"
      badgeText="Artificial Intelligence Suite"
      title="Smart AI Tools &"
      highlight="Automation"
      subtitle="High-speed AI utilities built for creators, developers, and automated digital workflows."
    />
  );
}