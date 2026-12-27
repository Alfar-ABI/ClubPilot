const test = require('node:test')
const assert = require('node:assert/strict')
const vm = require('node:vm')
const fs = require('node:fs')
const path = require('node:path')

const source = fs.readFileSync(path.join(__dirname, '..', 'app.js'), 'utf8')
function shift() {
  const context = vm.createContext({
    navigator: { language: 'en' },
    document: { getElementById: () => ({}) },
    innerWidth: 1200,
  })
  // Replace only the DOM renderer so each test can drive a fresh shift.
  vm.runInContext(source + '\nfunction render() {}', context)
  return code => vm.runInContext(code, context)
}

test('closing twice records one decision and retains the original finding', () => {
  const run = shift()
  assert.equal(run('selected'), 4)
  run("closeTask('clean'); closeTask('clean')")
  assert.equal(run('history.length'), 3)
  assert.equal(run('history[1].state'), 'open')
  assert.equal(run("desks.filter(d => d.state === 'open').length"), 1)
})

test('new examples respect occupied desks and reset restores the queue', () => {
  const run = shift()
  run('for (let i = 0; i < 15; i++) next()')
  assert.equal(run('history.length'), 6)
  assert.equal(run("desks.filter(d => d.state === 'busy').length"), 6)
  run('reset()')
  assert.equal(run('history.length'), 2)
})
