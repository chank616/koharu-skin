import { spawnSync } from 'child_process'
import * as fs from 'fs'

type Route = { uri: string; name: string | null }
const supportedPrefixes = ['auth.', 'user.', 'skinlib.', 'texture.', 'admin.']

type TreeObject = { [key: string]: Tree }
type Tree = TreeObject | string
const tree: TreeObject = {}

function escapeTemplate(text: string): string {
  return text.replace(/[\\`]|\$\{/g, '\\$&')
}

function parseURI(uri: string): string {
  const match = /\{([a-z]+)\}/.exec(uri)
  const param = match?.[1]
  if (!match || !param) {
    return `() => ${JSON.stringify('/' + uri)} as const`
  }

  const type =
    param.endsWith('id') ||
    ['texture', 'user', 'player', 'report'].includes(param)
      ? 'number'
      : 'string'
  const before = escapeTemplate(uri.slice(0, match.index))
  const after = escapeTemplate(uri.slice(match.index + match[0].length))
  return `(${param}: ${type}) => \`/${before}\${${param}}${after}\``
}

function parseTree(tree: TreeObject): string {
  const properties = Object.entries(tree)
    .sort(([a], [b]) => (a > b ? 1 : -1))
    .map(([key, value]) => {
      const name = /^[a-zA-Z_$][\w$]*$/.test(key) ? key : JSON.stringify(key)
      const code =
        typeof value === 'string' ? parseURI(value) : parseTree(value)
      return `${name}: ${code}`
    })
  return `{ ${properties.join(', ')} }`
}

const { stdout } = spawnSync(
  'php',
  ['artisan', 'route:list', '--json', '--columns=uri,name'],
  { encoding: 'utf-8' },
)
let routes: Route[]
try {
  routes = JSON.parse(stdout)
} catch (e) {
  console.error(stdout)
  throw e
}
routes
  .filter(
    (route) =>
      route.name &&
      supportedPrefixes.some((prefix) => route.name!.startsWith(prefix)) &&
      !route.name.endsWith('.'),
  )
  .forEach((route) => {
    const path = route.name!.split('.')
    const length = path.length

    path.reduce((object: TreeObject, p, index) => {
      if (index === length - 1) {
        object[p] = route.uri
        return tree
      }

      if (!object[p]) {
        object[p] = {}
      }
      return object[p] as TreeObject
    }, tree)
  })

const code = `export default ${parseTree(tree)};\n`
fs.writeFileSync('./resources/assets/src/scripts/urls.ts', code, {
  encoding: 'utf-8',
})
