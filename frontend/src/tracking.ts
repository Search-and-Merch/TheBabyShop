import { getSessionId, sendEvent, type EventType } from '@searchandmerch/tracking'
import { TRACKING_ID } from '@/constants'

export type { SearchClickData } from '@searchandmerch/tracking'

// setup() only runs when VITE_TRACKING_ID is set (see main.tsx), so skip events otherwise
export function track(type: EventType, data: unknown) {
  if (!TRACKING_ID) return
  sendEvent(type, data)
}

/** The shopper's session id for personalised results, or undefined without their consent. */
export function sessionId(): string | undefined {
  if (!TRACKING_ID) return undefined
  return getSessionId() ?? undefined
}
