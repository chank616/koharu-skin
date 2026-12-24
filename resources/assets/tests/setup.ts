import * as fs from 'fs'
import '@testing-library/jest-dom/vitest'
import yaml from 'js-yaml'

window.blessing = {
  base_url: '',
  locale: 'en',
  site_name: 'Blessing Skin',
  version: '4.0.0',
  extra: {},
  i18n: yaml.load(fs.readFileSync('resources/lang/en/front-end.yml', 'utf8')),
}

class Request {
  public url: string

  public headers: Headers

  constructor(url: string, init: RequestInit) {
    this.url = url
    Object.assign(this, init)
    this.headers = new Headers(init.headers)
  }
}
// Tests use relative URLs, which the native Request constructor rejects.
Object.assign(window, { Request })

const noop = () => undefined
Object.assign(console, {
  warn: noop,
  error: noop,
})
