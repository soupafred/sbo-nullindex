import type { MaybeRefOrGetter } from 'vue'

/**
 * Whether a sidebar link points at the current page (design system › Shell). A link also
 * stays active on the pages below it (/acme/ticket is active on /acme/ticket/123), unless
 * `exact` is set, e.g. for the company dashboard at /acme. Query and hash are ignored.
 */
export function useNavActive(to: MaybeRefOrGetter<string>, exact: MaybeRefOrGetter<boolean | undefined>) {
  const route = useRoute()
  const router = useRouter()

  return computed(() => {
    const target = trimSlash(router.resolve(toValue(to)).path)
    const current = trimSlash(route.path)
    if (current === target) return true
    return !toValue(exact) && target !== '/' && current.startsWith(`${target}/`)
  })
}

function trimSlash(path: string) {
  return path.length > 1 ? path.replace(/\/+$/, '') : path
}
