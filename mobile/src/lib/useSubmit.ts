import { useState } from 'react'
import { ApiError } from '../api/client'

/** Runs an async action once at a time and keeps its error, with per-field lookup for 422 answers. */
export function useSubmit(action: () => Promise<unknown>) {
  const [error, setError] = useState<unknown>(null)
  const [submitting, setSubmitting] = useState(false)

  async function submit() {
    if (submitting) return
    setSubmitting(true)
    setError(null)
    try {
      await action()
    } catch (caught) {
      setError(caught)
    } finally {
      setSubmitting(false)
    }
  }

  const fieldError = (field: string) => (error instanceof ApiError ? error.firstError(field) : undefined)
  return { submit, submitting, error, fieldError }
}
