const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

async function main() {
  console.log("Seeding GY HUB database...");

  // 1. Seed Categories
  const categoriesData = [
    {
      name: "AI Tools",
      slug: "ai-tools",
      description:
        "Next-gen generative utilities, image processors, and smart automation workflows.",
      iconName: "Sparkles",
      sortOrder: 1,
    },
    {
      name: "Android Apps",
      slug: "android-apps",
      description:
        "Privacy-first mobile applications, productivity locks, and daily utilities.",
      iconName: "Smartphone",
      sortOrder: 2,
    },
    {
      name: "Windows Software",
      slug: "windows-software",
      description:
        "Standalone desktop executables built for speed, testing, and creative workflows.",
      iconName: "Monitor",
      sortOrder: 3,
    },
    {
      name: "4K Wallpapers",
      slug: "wallpapers",
      description:
        "Watermark-free AI-crafted desktop and mobile artwork for creators and setups.",
      iconName: "Image",
      sortOrder: 4,
    },
    {
      name: "Premium Resources",
      slug: "premium-products",
      description:
        "Developer starter kits, automation scripts, UI assets, and digital bundles.",
      iconName: "Package",
      sortOrder: 5,
    },
  ];

  const categoryMap = {};
  for (const cat of categoriesData) {
    const saved = await prisma.category.upsert({
      where: { slug: cat.slug },
      update: {
        name: cat.name,
        description: cat.description,
        iconName: cat.iconName,
        sortOrder: cat.sortOrder,
      },
      create: cat,
    });
    categoryMap[cat.slug] = saved;
  }

  // 2. Seed Parent Projects (Business Modules)
  const desktopSuiteProject = await prisma.project.upsert({
    where: { slug: "gy-desktop-suite" },
    update: {},
    create: {
      name: "GY Desktop Suite",
      slug: "gy-desktop-suite",
      shortDescription:
        "High-performance Windows desktop utilities powered by local AI and automation.",
      fullDescription:
        "GY Desktop Suite brings standalone, fast, and privacy-focused desktop applications for Windows 10 and Windows 11 creators and developers.",
      status: "PUBLISHED",
      isFeatured: true,
      sortOrder: 1,
      categoryId: categoryMap["windows-software"].id,
    },
  });

  const mobileSecurityProject = await prisma.project.upsert({
    where: { slug: "gy-mobile-ecosystem" },
    update: {},
    create: {
      name: "GY Mobile Ecosystem",
      slug: "gy-mobile-ecosystem",
      shortDescription:
        "Android productivity, focus control, and privacy protection apps.",
      fullDescription:
        "Built for Android users who demand strict privacy, distraction-free study sessions, and reliable device security.",
      status: "PUBLISHED",
      isFeatured: true,
      sortOrder: 2,
      categoryId: categoryMap["android-apps"].id,
    },
  });

  // 3. Seed Individual Products inside Projects
  const productsData = [
    {
      name: "GY Object Remover",
      slug: "gy-object-remover",
      shortDescription:
        "AI-powered standalone Windows desktop studio to cleanly erase unwanted objects and blemishes from high-resolution photos offline.",
      fullDescription:
        "GY Object Remover uses advanced AI inpainting technology to remove unwanted objects, photobombers, and marks from photos directly on your Windows PC without uploading private images to the cloud.",
      features: [
        "Offline AI inpainting engine for complete privacy",
        "Precision brush & lasso selection tools",
        "Batch folder workflow support",
        "Zero recurring cloud credit fees",
      ],
      systemRequirements:
        "OS: Windows 10/11 (64-bit) | RAM: 8GB minimum (16GB recommended) | Storage: 1.5GB free space",
      platform: "Windows 11 / 10 (64-bit)",
      version: "v1.2.0",
      changelog: "v1.2.0: Faster brush response, improved edge blending, and lightweight launcher.",
      pricingType: "FREEMIUM",
      priceInr: 499,
      priceUsd: 9,
      status: "PUBLISHED",
      isFeatured: true,
      projectId: desktopSuiteProject.id,
      categoryId: categoryMap["windows-software"].id,
    },
    {
      name: "StrictLock Privacy Guard",
      slug: "strictlock",
      shortDescription:
        "Advanced Android app locker and focus shield with anti-uninstall protection, stealth vault, and distraction-free study modes.",
      fullDescription:
        "StrictLock helps students and professionals stay focused by locking distracting apps with master PIN/pattern security, anti-uninstall protection, and stealth access options.",
      features: [
        "Permanent free core app lock",
        "Anti-uninstall device admin shield",
        "Scheduled focus & study lock timers",
        "Stealth icon & dialpad unlock mode (Pro)",
      ],
      systemRequirements: "Android 10.0 or higher | 50MB free storage",
      platform: "Android 10+",
      version: "v2.0.4",
      changelog: "v2.0.4: Improved battery efficiency and onboarding setup flow.",
      pricingType: "FREEMIUM",
      priceInr: 199,
      priceUsd: 4,
      status: "PUBLISHED",
      isFeatured: true,
      projectId: mobileSecurityProject.id,
      categoryId: categoryMap["android-apps"].id,
    },
    {
      name: "GY App Tester Pro",
      slug: "gy-app-tester",
      shortDescription:
        "Automated 100-checkpoint Android APK functional and security audit tool for developers with instant PDF and HTML reporting.",
      fullDescription:
        "GY App Tester Pro connects via ADB to inspect Android APKs across 100 automated functional, UI, permission, and security checkpoints—generating client-ready HTML and PDF audit reports.",
      features: [
        "100 automated Android APK audit checkpoints",
        "One-click HTML and PDF audit report export",
        "Real-time device screen & log monitoring",
        "Built for QA engineers and indie developers",
      ],
      systemRequirements: "Windows 10/11 | Android device with USB Debugging (ADB)",
      platform: "Windows + ADB",
      version: "v1.0.8",
      changelog: "v1.0.8: Added PDF summary export and faster ADB device detection.",
      pricingType: "FREE",
      priceInr: 0,
      priceUsd: 0,
      status: "PUBLISHED",
      isFeatured: true,
      projectId: desktopSuiteProject.id,
      categoryId: categoryMap["windows-software"].id,
    },
  ];

  for (const prod of productsData) {
    await prisma.product.upsert({
      where: { slug: prod.slug },
      update: {
        name: prod.name,
        shortDescription: prod.shortDescription,
        fullDescription: prod.fullDescription,
        features: prod.features,
        systemRequirements: prod.systemRequirements,
        platform: prod.platform,
        version: prod.version,
        changelog: prod.changelog,
        pricingType: prod.pricingType,
        priceInr: prod.priceInr,
        priceUsd: prod.priceUsd,
        status: prod.status,
        isFeatured: prod.isFeatured,
        projectId: prod.projectId,
        categoryId: prod.categoryId,
      },
      create: prod,
    });
  }

  // 4. Seed Subscription Plans
  const plansData = [
    {
      name: "Free Explorer",
      slug: "free-plan",
      description: "Access free software releases and daily free 4K wallpapers.",
      interval: "FREE",
      priceInr: 0,
      priceUsd: 0,
      dailyDownloadLimit: 5,
      includesWallpapers: true,
      includesProTools: false,
      features: [
        "Access to all FREE software & apps",
        "5 free 4K wallpaper downloads per day",
        "Standard personal usage license",
      ],
    },
    {
      name: "Monthly Pro",
      slug: "monthly-pro",
      description: "Full access to watermark-free 4K/8K wallpapers and Pro member benefits.",
      interval: "MONTHLY",
      priceInr: 199,
      priceUsd: 5,
      dailyDownloadLimit: 50,
      includesWallpapers: true,
      includesProTools: true,
      features: [
        "Unlimited access to all PRO 4K & 8K wallpapers",
        "Zero watermarks on every download",
        "50 high-speed downloads per day",
        "Commercial & creator usage license",
        "Early access to new GY HUB tools",
      ],
    },
    {
      name: "Yearly Pro",
      slug: "yearly-pro",
      description: "Best value annual pass with maximum download limits and priority perks.",
      interval: "YEARLY",
      priceInr: 1499,
      priceUsd: 39,
      dailyDownloadLimit: 150,
      includesWallpapers: true,
      includesProTools: true,
      features: [
        "Save over 35% compared to monthly billing",
        "All Monthly Pro benefits included",
        "150 high-speed downloads per day",
        "Priority feature requests & support",
      ],
    },
  ];

  for (const plan of plansData) {
    await prisma.subscriptionPlan.upsert({
      where: { slug: plan.slug },
      update: {
        name: plan.name,
        description: plan.description,
        priceInr: plan.priceInr,
        priceUsd: plan.priceUsd,
        dailyDownloadLimit: plan.dailyDownloadLimit,
        includesWallpapers: plan.includesWallpapers,
        includesProTools: plan.includesProTools,
        features: plan.features,
      },
      create: plan,
    });
  }

  console.log("GY HUB database seeded successfully.");
}

main()
  .catch((e) => {
    console.error("Seed error:", e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });