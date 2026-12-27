const test = require('node:test')
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const vm = require('node:vm')

// Static checks for the plain HTML used by this lab. No network access.
for (const name of ['index.html', 'lab.html', 'review.html']) {
  const page = fs.readFileSync(path.join(__dirname, name), 'utf8')
  test(name + ' links and assets', () => {
    const origin = 'https://example.org/'
    const refs = [...page.matchAll(/\b(?:src|href)=["']([^"']+)["']/gi)]
    assert.ok(refs.length > 0)
    for (const [, ref] of refs) {
      const target = new URL(ref, origin + name)
      assert.equal(target.protocol, 'https:', ref)
      if (target.origin !== new URL(origin).origin) continue
      const file = path.join(__dirname, target.pathname === '/' ? 'index.html' : target.pathname)
      assert.ok(fs.statSync(file).isFile(), ref)
      if (target.hash) {
        const html = fs.readFileSync(file, 'utf8')
        assert.ok(html.includes('id="' + target.hash.slice(1) + '"'), ref)
      }
    }
  })
  test(name + ' inline scripts parse', () => {
    const scripts = [...page.matchAll(/<script>([\s\S]*?)<\/script>/gi)]
    assert.ok(scripts.length > 0)
    for (const [, script] of scripts) new vm.Script(script, {filename:name})
  })
}
