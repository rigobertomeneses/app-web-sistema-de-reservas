import { Redirect } from 'expo-router'

/** Placeholder route for the raised Book tab: its button opens the service picker, so this screen never shows. */
export default function NewBookingTab() {
  return <Redirect href="/" />
}
