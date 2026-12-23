interface Window {
  trans(key: string, parameters: object): string

  blessing: {
    base_url: string
    locale: string
    site_name: string
    version: string
    i18n: object
    extra: any
  }

  fetch: import('vitest').Mock

  $: import('vitest').Mock
}

declare let blessing: {
  base_url: string
  site_name: string
  locale: string
  version: string
  route: string
  extra: any
  i18n: object
  fetch: any
  notify?: { toast: import('../../src/scripts/toast').Toast }
  event: any
}
