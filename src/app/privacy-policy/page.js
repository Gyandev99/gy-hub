export const metadata = {
  title: "Privacy Policy | GY HUB",
  description: "Privacy Policy for GY HUB wallpapers, tools, and software.",
};

export default function PrivacyPolicyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-white/10 bg-[#151821] p-8 sm:p-10">
        <h1 className="text-3xl font-extrabold text-white">
          Privacy <span className="text-[#F5C451]">Policy</span>
        </h1>
        <p className="mt-2 text-xs text-[#9CA3AF]">
          Last updated: December 17, 2026
        </p>

        <div className="mt-8 space-y-6 text-sm leading-relaxed text-[#E5E7EB]">
          <section>
            <h2 className="text-lg font-bold text-white">1. Information We Collect</h2>
            <p className="mt-2 text-[#9CA3AF]">
              When you create an account on GY HUB, we collect basic details such as
              your name, email address, and encrypted login credentials. We also log
              download counts and basic device/IP data to protect the platform from abuse
              and enforce daily download limits.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-white">2. How We Use Your Information</h2>
            <p className="mt-2 text-[#9CA3AF]">
              We use your information to provide access to wallpapers, software, and
              tools, manage your account, respond to support requests, and improve the
              website experience. We do not sell your personal information to third parties.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-white">3. Cookies & Advertisements</h2>
            <p className="mt-2 text-[#9CA3AF]">
              GY HUB uses essential cookies to keep you signed in. In the future, we may
              display third-party advertisements (such as Google AdSense), which may use
              cookies to show relevant ads based on your browsing activity.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-white">4. Contact Us</h2>
            <p className="mt-2 text-[#9CA3AF]">
              If you have any questions or want to delete your account data, contact us at{" "}
              <a
                href="mailto:gydev.support@gmail.com"
                className="font-semibold text-[#F5C451] hover:underline"
              >
                gydev.support@gmail.com
              </a>
              .
            </p>
          </section>
        </div>
      </div>
    </div>
  );
}