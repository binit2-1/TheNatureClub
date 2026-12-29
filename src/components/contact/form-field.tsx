import type { ReactNode } from "react"

export const inputClass =
  "peer block w-full border-0 border-b border-ink/25 bg-transparent px-0 py-2 text-base text-ink outline-none transition-colors aria-invalid:border-red-700"

export function Field({
  label,
  id,
  optional,
  error,
  children,
}: {
  label: string
  id: string
  optional?: boolean
  error?: string
  children: ReactNode
}) {
  return (
    <div>
      <label
        htmlFor={id}
        className="text-xs font-bold tracking-[0.18em] text-navy/80 uppercase"
      >
        {label}
        {optional && <span className="ml-1.5 font-normal tracking-normal text-stone normal-case">(optional)</span>}
      </label>
      {children}
      {/* Focus rule: a gold line grows out from the centre over the field's own border. */}
      <span
        aria-hidden="true"
        className="-mt-px block h-px scale-x-0 bg-gold transition-transform duration-300 ease-out-strong peer-focus:scale-x-100"
      />
      {error && (
        <p id={`${id}-error`} className="mt-1.5 text-xs text-red-700">
          {error}
        </p>
      )}
    </div>
  )
}
