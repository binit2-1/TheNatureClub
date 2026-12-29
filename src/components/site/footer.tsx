import { FeedbackButton } from "@/components/contact/feedback-button"
import { FooterVideo } from "@/components/site/footer-video"

export function SiteFooter() {
  return (
    <footer className="relative isolate mt-auto flex h-[clamp(20rem,45vw,40rem)] items-center justify-center overflow-hidden bg-slate px-gutter">
      {/* Background video; hidden for reduced-motion users, who get the solid slate. */}
      <FooterVideo src="/videos/fish-loop-hd.webm" />
      <FeedbackButton />
    </footer>
  )
}
