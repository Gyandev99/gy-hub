import { Mail, Clock, ShieldCheck } from "lucide-react";

export const metadata = {
  title: "Contact Us | GY HUB",
  description: "Get in touch with the GY HUB / GyDev support team.",
};

export default function ContactPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-14 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-white/10 bg-[#151821] p-8 sm:p-10">
        <h1 className="text-3xl font-extrabold text-white">
          Contact <span className="text-[#F5C451]">Us</span>
        </h1>
        <p className="mt-2 text-sm text-[#9CA3AF]">
          Have a question, bug report, copyright inquiry, or feedback about GY HUB?
          Reach out to us using the details below.
        </p>

        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-white/10 bg-[#111319] p-5">
            <Mail className="h-5 w-5 text-[#F5C451]" />
            <h2 className="mt-3 text-sm font-bold text-white">Email Support</h2>
            <a
              href="mailto:gydev.support@gmail.com"
              className="mt-1 block break-all text-xs font-semibold text-[#F5C451] hover:underline"
            >
              gydev.support@gmail.com
            </a>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#111319] p-5">
            <Clock className="h-5 w-5 text-[#F5C451]" />
            <h2 className="mt-3 text-sm font-bold text-white">Response Time</h2>
            <p className="mt-1 text-xs text-[#9CA3AF]">
              Usually within 24–48 business hours.
            </p>
          </div>

          <div className="rounded-2xl border border-white/10 bg-[#111319] p-5">
            <ShieldCheck className="h-5 w-5 text-[#F5C451]" />
            <h2 className="mt-3 text-sm font-bold text-white">Developer</h2>
            <p className="mt-1 text-xs text-[#9CA3AF]">
              GyDev (GY HUB Ecosystem), India
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}