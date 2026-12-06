import { setConsent, type Consent } from '@searchandmerch/tracking'
import { TRACKING_ID } from '@/constants'

// A stand-in for a real consent banner (CMP): the shopper's choice is kept in localStorage and
// passed on to the tracker, which stores nothing on the device until analytics is granted.

export type CookieChoice = 'all' | 'essential'

const STORAGE_KEY = 'tbs_cookie_choice'

const listeners = new Set<() => void>()
let bannerOpen = readChoice() === null

export function readChoice(): CookieChoice | null {
  try {
    const value = localStorage.getItem(STORAGE_KEY)
    return value === 'all' || value === 'essential' ? value : null
  } catch {
    return null
  }
}

/** The tracker's consent for a choice, or undefined before the shopper has chosen. */
export function consentFor(choice: CookieChoice | null): Consent | undefined {
  if (choice === null) return undefined
  const state = choice === 'all' ? 'granted' : 'denied'
  return { analytics: state, personalisation: state }
}

export function saveChoice(choice: CookieChoice) {
  try {
    localStorage.setItem(STORAGE_KEY, choice)
  } catch {
    // Private browsing: the choice lasts for this page only.
  }
  const consent = consentFor(choice)
  if (TRACKING_ID && consent) setConsent(consent)
  bannerOpen = false
  listeners.forEach((l) => l())
}

export function openCookieSettings() {
  bannerOpen = true
  listeners.forEach((l) => l())
}

export function subscribeBanner(listener: () => void) {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function isBannerOpen() {
  return bannerOpen
}
