import { ArrowRight, Mail } from "lucide-react";
import Link from "next/link";
import SubscribeForm from "./SubscribeForm";

export default function Contact() {
  return (
    <section id="contact" className="px-5 pb-24 pt-4 sm:px-8 sm:pb-28 lg:px-10 lg:pb-32">
      <div className="relative mx-auto max-w-[1240px] overflow-hidden rounded-[24px] border border-violet-300/20 bg-[linear-gradient(115deg,#252045_0%,#161b36_56%,#102034_100%)] p-7 sm:p-10 lg:px-14 lg:py-14">
        <div className="pointer-events-none absolute -right-28 -top-40 h-[470px] w-[470px] rounded-full border border-white/[0.08]" aria-hidden="true" />
        <div className="pointer-events-none absolute -right-12 -top-24 h-[350px] w-[350px] rounded-full border border-white/[0.09]" aria-hidden="true" />
        <div className="pointer-events-none absolute -right-1 top-0 h-[250px] w-[250px] rounded-full border border-white/[0.07]" aria-hidden="true" />
        <div className="relative grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,400px)]">
          <div className="max-w-[715px]">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[#baacff]">Let&apos;s build what&apos;s next</p>
            <h2 className="mt-5 text-[clamp(2.3rem,4.25vw,4.25rem)] font-semibold leading-[1.1] tracking-[-0.05em] text-white">
              Your infrastructure deserves a better plan.
            </h2>
            <p className="mt-5 max-w-[590px] text-sm leading-7 text-[#b9bfd7] sm:text-base">
              Tell us what you&apos;re running, what isn&apos;t working and where you want to go. We&apos;ll start with the right conversation.
            </p>
          </div>
          <div className="min-w-0 w-full max-w-[500px] rounded-2xl border border-white/15 bg-[#0d1220]/75 p-5 sm:p-6 lg:justify-self-end">
            <h3 className="text-lg font-semibold tracking-tight text-white">Contact us</h3>
            <p className="mt-2 text-sm leading-6 text-slate-300">
              Leave your work email to request a conversation with our team.
            </p>
            <div className="mt-5">
              <SubscribeForm
                source="contact"
                inputId="cloud-contact-email"
                placeholder="Work email address"
                buttonText="Contact us"
                showIcon
                formClassName="flex flex-col gap-3"
                inputClassName="h-12 min-w-0 w-full rounded-lg border border-white/20 bg-[#141a2b] px-4 text-sm text-white placeholder:text-slate-400 outline-none transition focus:border-violet-400"
                buttonClassName="cloud-button-primary inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg px-5 py-3 text-sm font-semibold transition-colors"
              />
            </div>
            <div className="mt-5 flex flex-col gap-4 border-t border-white/10 pt-5">
              <a
                href="mailto:hosting@cyntax.cloud?subject=Cyntax%20Cloud%20infrastructure%20consultation"
                className="cloud-contact-link inline-flex items-center gap-2 self-start text-[13px] font-medium transition-colors"
              >
                <Mail className="h-4 w-4 shrink-0" aria-hidden="true" /> hosting@cyntax.cloud
              </a>
              <Link href="/?login=1" scroll={false} aria-haspopup="dialog" className="cloud-button-secondary inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-lg px-4 py-3 text-sm font-medium transition-colors">
                Already a client? Sign in <ArrowRight className="h-4 w-4 shrink-0" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
