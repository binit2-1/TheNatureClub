"use client"

import { useRef, useState, type FormEvent } from "react"
import { LoaderCircle } from "lucide-react"
import { FormDialog } from "@/components/contact/form-dialog"
import { Field, inputClass } from "@/components/contact/form-field"
import { TwigFrame, twigButton, twigSolid } from "@/components/ui/twig-frame"
import { TwigTextButton } from "@/components/ui/twig-link"
import { cn } from "@/lib/utils"
import { formValues, invalidFields, sendToInbox } from "@/lib/web3forms"

type Status = "idle" | "sending" | "sent" | "error"

/** The word "Feedback", with a branch that grows under it; opens the feedback form in an overlay. */
export function FeedbackButton() {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const [status, setStatus] = useState<Status>("idle")
  const [errors, setErrors] = useState<Record<string, string | undefined>>({})

  const open = () => {
    // Start fresh after a successful send; keep a half-written message otherwise.
    setStatus((s) => (s === "sent" ? "idle" : s))
    dialogRef.current?.showModal()
  }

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
      await sendToInbox(values, `Website feedback${values.name ? ` from ${values.name}` : ""}`)
      setStatus("sent")
    } catch (err) {
      console.error("Feedback form submission failed:", err)
      setStatus("error")
    }
  }

  const clearError = (name: string) =>
    setErrors((prev) => (prev[name] ? { ...prev, [name]: undefined } : prev))

  return (
    <>
      <TwigTextButton
        aria-haspopup="dialog"
        onClick={open}
        className="font-serif text-[clamp(1.6rem,1.2rem+1.6vw,2.5rem)] text-white drop-shadow-[0_1px_3px_rgb(40_22_8/0.45)] hover:drop-shadow-none focus-visible:drop-shadow-none [--leaf:#2f7d2a] [--twig:#3b2010]"
      >
        Feedback
      </TwigTextButton>

      <FormDialog
        ref={dialogRef}
        titleId="feedback-dialog-title"
        title={status === "sent" ? "Thank you" : "Share your feedback"}
        closeLabel="Close feedback form"
      >
        {status === "sent" ? (
          <p role="status" className="mt-6 text-center font-serif text-ink/80">
            Your feedback is on its way to us.
          </p>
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
              <Field label="Name" id="feedback-name" optional>
                <input id="feedback-name" name="name" type="text" autoComplete="name" autoFocus className={inputClass} />
              </Field>
              <Field label="Email" id="feedback-email" optional error={errors.email}>
                <input
                  id="feedback-email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  onInput={() => clearError("email")}
                  aria-invalid={!!errors.email}
                  aria-describedby={errors.email ? "feedback-email-error" : undefined}
                  className={inputClass}
                />
              </Field>
            </div>

            <Field label="Your feedback" id="feedback-message" error={errors.message}>
              <textarea
                id="feedback-message"
                name="message"
                required
                rows={3}
                placeholder="What did you like? What could be better?"
                onInput={() => clearError("message")}
                aria-invalid={!!errors.message}
                aria-describedby={errors.message ? "feedback-message-error" : undefined}
                className={cn(inputClass, "resize-y placeholder:text-stone/70")}
              />
            </Field>

            {status === "error" && (
              <p role="alert" className="text-center text-sm text-red-700">
                Sorry, that didn’t go through. Please try again in a moment.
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
                <TwigFrame arrangement={2} />
                {status === "sending" && <LoaderCircle aria-hidden="true" className="size-4 animate-spin" />}
                {status === "sending" ? "Sending…" : "Send feedback"}
              </button>
            </div>
          </form>
        )}
      </FormDialog>
    </>
  )
}
