import { FeedbackButton } from "@/components/contact/feedback-button"
import { FooterVideo } from "@/components/site/footer-video"

export function SiteFooter() {
  return (
    <footer className="relative isolate mt-auto flex h-[clamp(20rem,45vw,40rem)] items-center justify-center overflow-hidden bg-slate px-gutter">
      {/* Background video; hidden for reduced-motion users, who get the solid slate. */}
      <FooterVideo src="/videos/fish-loop-hd.webm" />
      <FeedbackButton className="rounded-full bg-cream px-8 py-3 text-ink shadow-lg transition-[background-color,scale] duration-150 ease-out hover:bg-gold active:scale-[0.97]" />
    </footer>
  )
}
