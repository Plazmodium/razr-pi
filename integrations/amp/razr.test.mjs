import assert from 'node:assert/strict'
import { spawnSync } from 'node:child_process'
import { mkdir, mkdtemp, readFile, readdir, rm, symlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import register, { description } from './razr.js'

function hook() {
  const registrations = []
  register(new Proxy({}, {
    get(_, key) {
      assert.equal(key, 'on', `Unexpected plugin capability: ${String(key)}`)
      return (event, handler) => registrations.push({ event, handler })
    },
  }))
  assert.equal(registrations.length, 1)
  assert.equal(registrations[0].event, 'agent.start')
  return registrations[0].handler
}

test('registers only agent.start, with no worker, state or publishing API access', () => {
  assert.equal(typeof hook(), 'function')
  assert.ok(description.length <= 300)
})

test('discovery returns visible guidance without Git, context access or filesystem writes', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'razr-hook-'))
  const original = process.cwd()
  try {
    process.chdir(directory)
    const handler = hook()
    const unavailable = new Proxy({}, { get() { throw new Error('Context access is not allowed') } })
    const result = await handler({ message: 'Use Razr for this project: a small CLI' }, unavailable)
    assert.deepEqual(Object.keys(result), ['message'])
    assert.deepEqual(Object.keys(result.message), ['display', 'content'])
    assert.equal(result.message.display, true)
    const paragraphs = result.message.content.split('\n\n')
    assert.equal(paragraphs.length, 3)
    for (const sentence of [
      'begin discovery here, even without Git.',
      'Opt-in starts discovery only.',
      'give it to a separate builder via native Amp delegation.',
      "without the builder's reasoning or each other's findings.",
      'A missing prerequisite makes a check incomplete; a reproducible mismatch is a defect.',
      'No routine third full run.',
      'Leave merge to the human.',
      'do not start the legacy Razr lifecycle',
    ]) assert.ok(result.message.content.includes(sentence), sentence)
    for (const message of [
      'use razr for this project: another goal',
      'Use Razr for this project:\tgoal',
      'Use Razr for this project: first\u2028second',
      'Use Razr for this project: first\u2029second',
    ]) assert.deepEqual(await handler({ message }, unavailable), result)
    assert.deepEqual(await readdir(directory), [])
  } finally {
    process.chdir(original)
    await rm(directory, { recursive: true, force: true })
  }
})

test('ordinary, empty, embedded and multiline prompts return no added guidance', async () => {
  const handler = hook()
  for (const message of [
    '', 'Fix this bug', 'Use Razr for this project:',
    'Use Razr for this project:   ', 'Use Razr for this project:\t',
    'Use Razr for this project:goal', ' Use Razr for this project: goal',
    'Please Use Razr for this project: goal',
    'Use Razr for this project: goal\nsecond line',
    'Use Razr for this project: goal\n',
    'Use Razr for this project: goal\r\n',
  ]) assert.equal(await handler({ message }), undefined, JSON.stringify(message))
})

test('Ship and Push to Branch do not opt in, even with matching text', async () => {
  const handler = hook()
  for (const changesWorkflow of ['ship', 'push_branch']) {
    assert.equal(await handler({
      message: 'Use Razr for this project: goal', changesWorkflow,
    }), undefined)
  }
})

test('trigger matches text, not authenticated human provenance, and stores no enrollment', async () => {
  const handler = hook()
  const event = { message: 'Use Razr for this project: goal' }
  const first = await handler(event)
  assert.equal(await handler({ message: 'Continue' }), undefined)
  assert.deepEqual(await handler(event), first)
  assert.deepEqual(await hook()(event), first)
})

for (const scenario of ['clean', 'existing plugin', 'dangling destination', 'linked plugins', 'linked .amp']) {
  test(`documented setup: ${scenario}`, async () => {
    const directory = await mkdtemp(join(tmpdir(), 'razr-setup-'))
    try {
      const project = join(directory, 'project')
      const external = join(directory, 'external')
      const source = join(directory, 'source checkout')
      await mkdir(project)
      await mkdir(external)
      await mkdir(join(source, 'integrations/amp'), { recursive: true })
      const bytes = await readFile(new URL('./razr.js', import.meta.url))
      await writeFile(join(source, 'integrations/amp/razr.js'), bytes)
      const destination = join(project, '.amp/plugins/razr.js')
      if (scenario === 'linked .amp') {
        await symlink(external, join(project, '.amp'), 'dir')
      } else if (scenario === 'linked plugins') {
        await mkdir(join(project, '.amp'))
        await symlink(external, join(project, '.amp/plugins'), 'dir')
      } else if (scenario !== 'clean') {
        await mkdir(join(project, '.amp/plugins'), { recursive: true })
        if (scenario === 'existing plugin') await writeFile(destination, 'preserve this plugin\n')
        else await symlink(join(external, 'razr.js'), destination)
      }
      const markdown = await readFile(new URL('./README.md', import.meta.url), 'utf8')
      const recipe = markdown.match(/```sh\n([\s\S]*?)\n```/)[1]
      const result = spawnSync('/bin/sh', ['-c', recipe.replaceAll('/path/to/razr', source)], {
        cwd: project, encoding: 'utf8',
      })
      assert.ifError(result.error)
      assert.equal(result.signal, null)
      assert.deepEqual({ status: result.status, external: await readdir(external, { recursive: true }) }, {
        status: scenario === 'clean' ? 0 : 1, external: [],
      }, result.stderr)
      if (scenario === 'clean') assert.deepEqual(await readFile(destination), bytes)
      if (scenario === 'existing plugin') assert.equal(await readFile(destination, 'utf8'), 'preserve this plugin\n')
    } finally {
      await rm(directory, { recursive: true, force: true })
    }
  })
}
