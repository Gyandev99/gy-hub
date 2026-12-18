export const metadata = {
  title: "Refund Policy | GY HUB",
  description: "Cancellation and Refund Policy for GY HUB digital goods and plans.",
};

export default function RefundPolicyPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-white/10 bg-[#151821] p-8 sm:p-10">
        <h1 className="text-3xl font-extrabold text-white">
          Refund <span className="text-[#F5C451]">Policy</span>
        </h1>
        <p className="mt-2 text-xs text-[#9CA3AF]">
          Last updated: December 17, 2026
        </p>

        <div className="mt-8 space-y-6 text-sm leading-relaxed text-[#E5E7EB]">
          <section>
            <h2 className="text-lg font-bold text-white">1. Digital Products</h2>
            <p className="mt-2 text-[#9CA3AF]">
              GY HUB provides digital items such as wallpapers, software tools, and
              memberships. Because digital products cannot be returned once accessed or
              downloaded, payments for digital downloads and active plans are generally
              non-refundable.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-white">2. Duplicate or Failed Payments</h2>
            <p className="mt-2 text-[#9CA3AF]">
              If money is deducted twice or a payment fails to activate your plan due to a
              technical error, please email us with your transaction ID within 7 days.
              Verified duplicate charges will be refunded to your original payment method.
            </p>
          </section>

          <section>
            <h2 className="text-lg font-bold text-white">3. Need Help?</h2>
            <p className="mt-2 text-[#9CA3AF]">
              For any billing or refund inquiries, write to{" "}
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