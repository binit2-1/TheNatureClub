"use client"

import {
  createContext,
  useCallback,
  useContext,
  useRef,
  useState,
  type FormEvent,
  type ReactNode,
} from "react"
import { LoaderCircle } from "lucide-react"
import { FormDialog } from "@/components/contact/form-dialog"
import { Field, inputClass } from "@/components/contact/form-field"
import { TwigFrame, twigButton, twigSolid } from "@/components/ui/twig-frame"
import { cn } from "@/lib/utils"
import { formValues, invalidFields, sendToInbox } from "@/lib/web3forms"

export const CONTACT_TOPICS = [
  "Booking a tour",
  "A custom trip",
  "Prints & licensing",
  "Something else",
] as const

type Topic = (typeof CONTACT_TOPICS)[number]
type Status = "idle" | "sending" | "sent" | "error"
type FieldErrors = Partial<Record<"name" | "email" | "phone" | "message", string>>

const ContactContext = createContext<((topic?: Topic) => void) | null>(null)

export function useContactDialog() {
  const open = useContext(ContactContext)
  if (!open) throw new Error("useContactDialog must be used inside <ContactProvider>")
  return open
}

/**
 * Opens the contact form. It's a real link to the contact page, so it still lands
 * somewhere useful before hydration.
 */
export function ContactButton({
  topic,
  className,
  children,
}: {
  topic?: Topic
  className?: string
  children: ReactNode
}) {
  const open = useContactDialog()
  return (
    <a
      href="/contact"
      aria-haspopup="dialog"
      onClick={(e) => {
        e.preventDefault()
        open(topic)
      }}
      className={className}
    >
      {children}
    </a>
  )
}

export function ContactProvider({ children }: { children: ReactNode }) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [topic, setTopic] = useState<Topic>(CONTACT_TOPICS[0])
  const [status, setStatus] = useState<Status>("idle")
  const [errors, setErrors] = useState<FieldErrors>({})

  const open = useCallback((next?: Topic) => {
    if (next) setTopic(next)
    // Start fresh after a successful send; keep a half-written message otherwise.
    setStatus((s) => (s === "sent" ? "idle" : s))
    dialogRef.current?.showModal()
  }, [])

  const close = () => dialogRef.current?.close()

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = e.currentTarget

    if (!form.checkValidity()) {
      setErrors(invalidFields(form))
      return
    }

    const values = formValues(form)
    setStatus("sending")
    try {
      await sendToInbox(values, `${values.topic} — enquiry from ${values.name}`)
      form.reset()
      setTopic(CONTACT_TOPICS[0])
      setStatus("sent")
    } catch (err) {
      console.error("Contact form submission failed:", err)
      setStatus("error")
    }
  }

  const clearError = (name: keyof FieldErrors) =>
    setErrors((prev) => (prev[name] ? { ...prev, [name]: undefined } : prev))

  return (
    <ContactContext.Provider value={open}>
      {children}

      <FormDialog
        ref={dialogRef}
        titleId="contact-dialog-title"
        eyebrow="Contact Me"
        title={status === "sent" ? "Thank you" : "Let’s plan your next frame"}
        closeLabel="Close contact form"
      >
        {status === "sent" ? (
          <div className="mt-6 text-center" role="status">
            {/* A rare, happy moment: the check draws itself in. */}
            <svg
              viewBox="0 0 48 48"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
              className="draw-in mx-auto mb-5 size-12 text-leaf"
            >
              <circle cx="24" cy="24" r="22" pathLength={1} />
              <path d="M15 24.5 L21.5 31 L33 18" pathLength={1} />
            </svg>
            <p className="font-serif text-ink/80">
              Your message is on its way. We usually reply within a working day.
            </p>
            <button
              type="button"
              onClick={close}
              className={cn(twigButton, "mt-8 inline-flex items-center px-7 py-2.5 text-sm transition-[scale] duration-150 ease-out active:scale-[0.97]")}
            >
              <TwigFrame arrangement={1} />
              Close
            </button>
          </div>
        ) : (
          <form noValidate onSubmit={onSubmit} className="mt-6 space-y-5">
            {/* Web3Forms honeypot: bots tick it, people never see it. */}
            <input
              type="checkbox"
              name="botcheck"
              tabIndex={-1}
              autoComplete="off"
              aria-hidden="true"
              className="hidden"
            />

            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Name" id="contact-name" error={errors.name}>
                <input
                  id="contact-name"
                  name="name"
                  type="text"
                  required
                  autoComplete="name"
                  autoFocus
                  onInput={() => clearError("name")}
                  aria-invalid={!!errors.name}
                  aria-describedby={errors.name ? "contact-name-error" : undefined}
                  className={inputClass}
                />
              </Field>
              <Field label="Email" id="contact-email" error={errors.email}>
                <input
                  id="contact-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  onInput={() => clearError("email")}
                  aria-invalid={!!errors.email}
                  aria-describedby={errors.email ? "contact-email-error" : undefined}
                  className={inputClass}
                />
              </Field>
            </div>

            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Phone" id="contact-phone" optional error={errors.phone}>
                <input
                  id="contact-phone"
                  name="phone"
                  type="tel"
                  autoComplete="tel"
                  pattern="[+0-9 ()\-]{7,}"
                  onInput={() => clearError("phone")}
                  aria-invalid={!!errors.phone}
                  aria-describedby={errors.phone ? "contact-phone-error" : undefined}
                  className={inputClass}
                />
              </Field>
              <Field label="About" id="contact-topic">
                <select
                  id="contact-topic"
                  name="topic"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value as Topic)}
                  className={cn(inputClass, "cursor-pointer")}
                >
                  {CONTACT_TOPICS.map((t) => (
                    <option key={t}>{t}</option>
                  ))}
                </select>
              </Field>
            </div>

            <Field label="Message" id="contact-message" error={errors.message}>
              <textarea
                id="contact-message"
                name="message"
                required
                rows={4}
                placeholder="Where would you like to go, and when?"
                onInput={() => clearError("message")}
                aria-invalid={!!errors.message}
                aria-describedby={errors.message ? "contact-message-error" : undefined}
                className={cn(inputClass, "resize-y placeholder:text-stone/70")}
              />
            </Field>

            {status === "error" && (
              <p role="alert" className="text-center text-sm text-red-700">
                Sorry, that didn’t go through. Please try again, or write to us directly.
              </p>
            )}

            <div className="pt-2 text-center">
              <button
                type="submit"
                disabled={status === "sending"}
                className={cn(
                  twigButton,
                  twigSolid,
                  "inline-flex min-w-40 items-center justify-center gap-2 px-7 py-2.5 text-sm transition-[scale,opacity] duration-150 ease-out active:scale-[0.97] disabled:cursor-wait disabled:opacity-70"
                )}
              >
                <TwigFrame arrangement={0} />
                {status === "sending" && <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />}
                {status === "sending" ? "Sending…" : "Send message"}
              </button>
            </div>
          </form>
        )}
      </FormDialog>
    </ContactContext.Provider>
  )
}
