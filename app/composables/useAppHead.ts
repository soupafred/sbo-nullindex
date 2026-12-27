/**
 * Document-wide head: `<html lang>` and `data-theme`, and the title template. Used by app.vue
 * and error.vue, because Nuxt renders the error page in place of app.vue.
 */
export function useAppHead() {
  const { t } = useI18n()
  const localeHead = useLocaleHead()
  const { theme } = useTheme()

  useHead({
    htmlAttrs: {
      // lang follows the UI language (en / km) for screen readers and Khmer shaping.
      'lang': () => localeHead.value.htmlAttrs.lang,
      // 'system' leaves the attribute off so CSS follows the OS setting.
      'data-theme': () => theme.value === 'system' ? undefined : theme.value,
    },
    titleTemplate: title => title ? `${title} · ${t('app.name')}` : t('app.name'),
  })
}
