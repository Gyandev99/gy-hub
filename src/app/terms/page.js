export const metadata = {
  title: "Terms & Conditions | GY HUB",
  description: "Terms and Conditions for using GY HUB.",
};

export default function TermsPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-white/10 bg-[#151821] p-8 sm:p-10">
        <h1 className="text-3xl font-extrabold text-white">
          Terms & <span className="text-[#F5C451]">Conditions</span>
        </h1>
        <p className="mt-2 text-xs text-[#9CA3AF]">
          Last updated: December 17, 2026
        </p>

        <div className="mt-8 space-y-6 text-sm leading-relaxed text-[#E5E7EB]">
          <section>
            <h2 className="text-lg font-bold text-white">1. Acceptance of Terms</h2>
            <p className="mt-2 text-[#9CA3AF]">
              By accessing or using GY HUB, you agree to follow these Terms & Conditions.
              If you do not agree, please do not use the website.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-white">2. Use of Wallpapers & Software</h2>
            <p className="mt-2 text-[#9CA3AF]">
              Wallpapers, apps, and tools downloaded from GY HUB are for personal use unless
              a specific commercial license is provided. You may not resell, redistribute,
              or claim ownership of our content as your own.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-white">3. Accounts & Fair Usage</h2>
            <p className="mt-2 text-[#9CA3AF]">
              You are responsible for keeping your account credentials safe. Automated
              scraping, abusing daily limits, or attempting to bypass access restrictions
              may result in account suspension.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-white">4. Changes to Terms</h2>
            <p className="mt-2 text-[#9CA3AF]">
              We may update these terms at any time as new features, paid plans, or apps
              are launched. Continued use of GY HUB means you accept the updated terms.
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}