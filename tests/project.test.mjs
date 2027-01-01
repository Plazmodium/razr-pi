import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import { readFile, readdir, stat } from 'node:fs/promises'
import { dirname, relative, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'
import test from 'node:test'
import register from '../integrations/amp/razr.js'

const root = fileURLToPath(new URL('../', import.meta.url))

// Inspect working-tree files, including new files, not Git's pre-cleanup index.
async function entries(directory = root) {
  const paths = []
  for (const entry of await readdir(directory, { withFileTypes: true })) {
    const path = resolve(directory, entry.name)
    const name = relative(root, path).split(sep).join('/')
    if (name === '.git' || name === '.amp/in') continue
    paths.push(name)
    if (entry.isDirectory()) paths.push(...await entries(path))
  }
  return paths
}

function withoutFences(markdown) {
  return markdown.replace(/^```[^\n]*\n[\s\S]*?^```\s*$/gm, '')
}

// GitHub-style heading IDs for the plain ATX headings used by these documents.
function fragments(markdown) {
  const counts = new Map()
  return new Set([...withoutFences(markdown).matchAll(/^#{1,6}\s+(.+?)\s*#*$/gm)].map(([, title]) => {
    const slug = title.toLowerCase().replace(/[^\p{L}\p{N}_\-\s]/gu, '').replace(/\s/g, '-')
    const count = counts.get(slug) ?? 0
    counts.set(slug, count + 1)
    return count ? `${slug}-${count}` : slug
  }))
}

function links(markdown) {
  const text = withoutFences(markdown)
  return [
    ...[...text.matchAll(/!?\[[^\]\n]*\]\(([^\s)]+)(?:\s+"[^"]*")?\)/g)].map(match => match[1]),
    ...[...text.matchAll(/(?:href|src)="([^"]+)"/g)].map(match => match[1]),
  ]
}

test('local Markdown links and fragments resolve inside the portable tree', async () => {
  const documents = (await entries()).filter(path => path.endsWith('.md'))
  assert.ok(documents.includes('README.md'))
  for (const document of documents) {
    const source = await readFile(resolve(root, document), 'utf8')
    for (const link of links(source)) {
      if (/^(?:[a-z][a-z\d+.-]*:|\/\/)/i.test(link)) continue
      const [pathname, fragment] = link.split('#')
      const target = resolve(root, dirname(document), decodeURIComponent(pathname || document.split('/').at(-1)))
      const local = relative(root, target)
      assert.ok(local !== '..' && !local.startsWith(`..${sep}`), `${document}: outside-tree link ${link}`)
      assert.ok((await stat(target)).isFile(), `${document}: missing file ${link}`)
      if (fragment) {
        assert.ok(target.endsWith('.md'), `${document}: fragment on non-Markdown ${link}`)
        assert.ok(fragments(await readFile(target, 'utf8')).has(decodeURIComponent(fragment)), `${document}: missing fragment ${link}`)
      }
    }
  }
})

test('link extraction and heading IDs include setup punctuation and reject nonexistent fragments', () => {
  const markdown = '# Setup — instructions, not actions performed by this change\n\n## Same\n\n## Same\n\n[go](doc.md#same-1)\n![pug](assets/banner.png)\n\n```sh\n[not a link](absent.md)\n```\n'
  assert.deepEqual(links(markdown), ['doc.md#same-1', 'assets/banner.png'])
  const ids = fragments(markdown)
  assert.ok(ids.has('setup--instructions-not-actions-performed-by-this-change'))
  assert.ok(ids.has('same-1'))
  assert.equal(ids.has('missing'), false)
})

test('README starts with the exact relative sleeping-pug banner, a 2172×724 PNG', async () => {
  const readme = await readFile(resolve(root, 'README.md'), 'utf8')
  const image = readme.match(/^!\[([^\]]+)\]\(([^)]+)\)/)
  assert.ok(image, 'README must begin with the banner')
  assert.match(image[1], /sleeping pug/i)
  assert.equal(image[2], 'assets/razr-banner.png')
  const png = await readFile(resolve(root, image[2]))
  assert.equal(createHash('sha256').update(png).digest('hex'), '52e23ed50b80a3594bdba0f107c20b187a7bb3de387de36424a61a0f5b18c7e4')
  assert.deepEqual(png.subarray(0, 8), Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
  assert.equal(png.toString('ascii', 12, 16), 'IHDR')
  assert.deepEqual([png.readUInt32BE(16), png.readUInt32BE(20)], [2172, 724])
})

test('README supplies a concrete trigger accepted by the unchanged 0.2.0 hook', async () => {
  const readme = await readFile(resolve(root, 'README.md'), 'utf8')
  const prompt = readme.match(/```text\n([^\n]+)\n```/i)?.[1]
  assert.equal(prompt, 'Use Razr for this project: add --json output to the status CLI')
  let handler
  register({ on(event, callback) { assert.equal(event, 'agent.start'); handler = callback } })
  assert.equal((await handler({ message: prompt })).message.display, true)
  assert.equal(await handler({ message: 'Fix this bug' }), undefined)
  const plugin = await readFile(resolve(root, 'integrations/amp/razr.js'))
  assert.equal(createHash('sha256').update(plugin).digest('hex'), '2be96e80c1a4549d3b3ac73300c437eed2a89a6afc059b8c8352d16d84f9ce16')
})

test('retired implementation, history, runtime state and discoverable resources are absent', async () => {
  const paths = await entries()
  const retired = [
    '.pi', '.razr', 'razr.yaml', 'SOURCE_BASELINE.md', 'packages',
    '.amp/plugins', '.amp/skills', '.agents', '.claude',
    'docs/history', 'docs/05-vertical-slices.md', 'docs/CURRENT.md',
    'docs/architecture-contract.md', 'docs/architecture.md', 'docs/audits',
    'docs/campaigns', 'docs/capabilities.md', 'docs/design',
    'docs/general-end-to-end-delivery-approval.md',
    'docs/general-end-to-end-delivery-contract.md', 'docs/testing.md',
  ]
  for (const path of paths) {
    assert.ok(!retired.some(prefix => path === prefix || path.startsWith(`${prefix}/`)), `retired path: ${path}`)
    assert.doesNotMatch(path, /(?:^|\/)(?:SKILL\.md|razr\.yaml)$|\.(?:py|pyc|yaml|yml)$/, `retired resource: ${path}`)
    if (path.startsWith('tests/')) assert.equal(path, 'tests/project.test.mjs', `obsolete test: ${path}`)
  }
})
