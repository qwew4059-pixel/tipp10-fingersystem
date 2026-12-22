/** Ask the trainer to start a lesson. */
export const START_EVENT = 'tipp10:start'

export function requestStart(): void {
  window.dispatchEvent(new CustomEvent(START_EVENT))
}
