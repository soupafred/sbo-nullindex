/**
 * Gives a cut-off text its full value as a native tooltip, only while it is cut off.
 * Call on pointerenter of the element that has `text-overflow: ellipsis`.
 */
export function titleIfTruncated(event: Event, text: string) {
  const el = event.currentTarget as HTMLElement
  if (el.scrollWidth > el.clientWidth) el.title = text
  else el.removeAttribute('title')
}
