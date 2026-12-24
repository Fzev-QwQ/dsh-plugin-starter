/**
 * Static checks for the starter plugin. They catch the mistakes that are easy
 * to make while renaming the package or editing the files, without starting
 * DeepSeek Harness:
 *
 * - the manifest declares a bundle patch, a Client module, and the icon export
 * - the patch row name equals the package name
 * - the Client module's PACKAGE constant equals the package name, and the
 *   loader id uses it
 * - the runtime files and icon are listed in package.json `files`
 * - every locale/*.json has a title and a description
 * - the icon is an SVG under 256 KiB
 *
 * Run with: npm run check
 */
import assert from 'node:assert/strict'
import { readFile, readdir } from 'node:fs/promises'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const read = (relative) => readFile(path.join(root, relative), 'utf8')
const readJson = async (relative) => JSON.parse(await read(relative))
const normalize = (relative) => relative.replace(/^\.\//u, '')

const pkg = await readJson('package.json')
assert.equal(typeof pkg.name, 'string', 'package.json must have a name')
assert.ok(pkg.dsh?.bundle?.patch, 'package.json must declare dsh.bundle.patch')
assert.ok(pkg.dsh?.client, 'package.json must declare dsh.client')
assert.ok(pkg.exports?.['.'], 'package.json must export the Host entry')
assert.ok(pkg.exports?.['./client'], 'package.json must export ./client')
assert.ok(pkg.exports?.['./icon'], 'package.json must export ./icon')

const files = new Set(pkg.files ?? [])
for (const [label, relative] of [
  ['Host entry', pkg.exports['.']],
  ['Client entry', pkg.exports['./client']],
  ['bundle patch', pkg.dsh.bundle.patch],
  ['icon', pkg.exports['./icon']],
]) {
  assert.ok(
    files.has(normalize(relative)),
    `package.json files must include the ${label} (${normalize(relative)})`,
  )
}
assert.ok(
  [...files].some((entry) => entry === 'locale' || entry.startsWith('locale/')),
  'package.json files must include the locale metadata',
)

const escapedName = pkg.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')

// The bundle patch row's module name must resolve to this package.
const patch = await read(pkg.dsh.bundle.patch)
assert.match(
  patch,
  new RegExp(`^\\s*name:\\s*['"]?${escapedName}['"]?\\s*$`, 'm'),
  `the patch row name must equal the package name (${pkg.name})`,
)

// The browser module loader id must equal the package name. The starter keeps
// one PACKAGE constant for the loader id and the identifiers derived from it.
const client = await read(normalize(pkg.exports['./client']))
const declared = client.match(/const\s+PACKAGE\s*=\s*['"]([^'"]+)['"]/u)
assert.ok(declared, "client.js must declare const PACKAGE = '<package name>'")
assert.equal(declared[1], pkg.name, 'the client PACKAGE constant must equal the package name')
assert.match(client, /id:\s*PACKAGE\b/u, 'the loader id must use PACKAGE')

// Display metadata: en and zh are the baseline languages this starter ships.
const localeDir = path.join(root, 'locale')
const localeFiles = (await readdir(localeDir)).filter((name) => name.endsWith('.json')).sort()
assert.ok(localeFiles.includes('en.json'), 'locale/en.json is required')
assert.ok(localeFiles.includes('zh.json'), 'locale/zh.json is required')
for (const file of localeFiles) {
  const meta = await readJson(`locale/${file}`)
  assert.equal(typeof meta.meta?.title, 'string', `locale/${file} needs meta.title`)
  assert.ok(meta.meta.title.length > 0, `locale/${file} needs a non-empty meta.title`)
  assert.equal(typeof meta.meta?.description, 'string', `locale/${file} needs meta.description`)
  assert.ok(meta.meta.description.length > 0, `locale/${file} needs a non-empty meta.description`)
}

const icon = await read(normalize(pkg.exports['./icon']))
assert.match(icon, /^<svg[\s>]/, 'the icon must be an SVG document')
assert.ok(Buffer.byteLength(icon) <= 256 * 1024, 'the icon must stay under 256 KiB')

console.log('static checks passed')
