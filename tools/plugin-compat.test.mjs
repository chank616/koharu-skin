import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { Buffer } from 'node:buffer'
import { URL } from 'node:url'
import { test } from 'node:test'
import { JSDOM, ResourceLoader } from 'jsdom'

const app = readFileSync('resources/views/assets/app.twig', 'utf8').replaceAll(
  '{{ cdn_base }}',
  '',
)
const footer = readFileSync('resources/views/shared/foot.twig', 'utf8')
const script = footer.split('\n').find((line) => line.includes('for attribute'))
const tag = (name) =>
  script.replace(/{% for attribute.*{% endfor %}/, ` src="/${name}.js"`)

class LocalAssets extends ResourceLoader {
  async fetch(url) {
    const path = new URL(url).pathname
    if (/^\/app\/[\w.-]+\.js$/.test(path)) return readFileSync('public' + path)
    if (path === '/first.js')
      return Buffer.from(`
      window.order = ['first']
      window.ready = !!(React.createElement && ReactDOM.render && $.fn.modal &&
        blessing.fetch.get && blessing.notify.showModal && blessing.event.on && trans)
    `)
    if (path === '/second.js') return Buffer.from("order.push('second')")
    throw new Error('Unexpected asset: ' + path)
  }
}

function page(html) {
  return new Promise((resolve, reject) => {
    const dom = new JSDOM(
      `<body><script>window.blessing = { i18n: {} }</script>${app}${html}`,
      {
        url: 'https://local.test/',
        resources: new LocalAssets(),
        runScripts: 'dangerously',
        beforeParse(window) {
          window.addEventListener('error', (event) => reject(event.error))
          window.addEventListener('load', () => resolve(dom))
        },
      },
    )
  })
}

test('plugin scripts run in order before later footer code', async (t) => {
  const dom = await page(
    `${tag('first')}${tag('second')}<script>window.snapshot = window.order?.join(',')</script>`,
  )
  t.after(() => dom.window.close())
  assert.equal(dom.window.ready, true)
  assert.equal(dom.window.snapshot, 'first,second')
})

test('custom JS shares classic globals with inline handlers and footer scripts', async (t) => {
  const inline = footer
    .split('{% if inline_js %}')[1]
    .split('{% endif %}')[0]
    .replace(
      /{{ inline_js.*}}/,
      `
      var customValue = window.order.length
      function customHandler() { return customValue + 1 }
    `,
    )
  const dom = await page(`${tag('first')}${inline}
    <script>window.beforeClick = window.customValue</script>
    <button onclick="this.textContent = customHandler()">run</button>`)
  t.after(() => dom.window.close())
  assert.equal(dom.window.beforeClick, 1)
  const button = dom.window.document.querySelector('button')
  button.click()
  assert.equal(button.textContent, '2')
})
