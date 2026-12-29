// Public by design: Web3Forms keys only allow sending to the inbox they were created for.
const ACCESS_KEY = process.env.NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY
const ENDPOINT = "https://api.web3forms.com/submit"

/** Form values as an object, without blank optional fields (they'd be empty rows in the email). */
export function formValues(form: HTMLFormElement) {
  return Object.fromEntries(
    [...new FormData(form)].filter(([, value]) => typeof value !== "string" || value.trim())
  )
}

/** Validation messages of the form's invalid fields, keyed by field name; focuses the first one. */
export function invalidFields(form: HTMLFormElement): Record<string, string> {
  const errors: Record<string, string> = {}
  for (const el of form.querySelectorAll<HTMLInputElement | HTMLTextAreaElement>(
    "input[name], textarea[name]"
  )) {
    if (!el.validity.valid) errors[el.name] = el.validationMessage
  }
  form.querySelector<HTMLElement>(":invalid")?.focus()
  return errors
}

/** Emails the values to the site's inbox. Throws if they weren't accepted. */
export async function sendToInbox(values: Record<string, FormDataEntryValue>, subject: string) {
  if (!ACCESS_KEY) throw new Error("NEXT_PUBLIC_WEB3FORMS_ACCESS_KEY is not set.")

  const res = await fetch(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify({
      ...values,
      access_key: ACCESS_KEY,
      subject,
      from_name: "The Nature Club website",
    }),
  })
  const json = (await res.json()) as { success?: boolean; message?: string }
  if (!res.ok || !json.success) throw new Error(json.message || `HTTP ${res.status}`)
}
