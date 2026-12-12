const assert = require('node:assert/strict')
const { spawn } = require('node:child_process')
const fs = require('node:fs')
const path = require('node:path')

const base = 'http://127.0.0.1:3002'
const source = fs.readFileSync(
  path.join(__dirname, 'index.js'), 'utf8'
)
const pkg = require('./package.json')

const delay = ms => new Promise(resolve => setTimeout(resolve, ms))

const pass = message => {
  console.log(`PASS - ${message}`)
}

const main = async () => {
  let stdout = ''
  let stderr = ''

  const server = spawn(process.execPath, ['index.js'], {
    cwd: __dirname,
    env: { ...process.env, PORT: '3002' },
    windowsHide: true
  })

  server.stdout.setEncoding('utf8')
  server.stderr.setEncoding('utf8')

  server.stdout.on('data', data => { stdout += data })
  server.stderr.on('data', data => { stderr += data })

  try {
    // Wait for isolated test server
    for (let i = 0; i < 40; i++) {
      if (server.exitCode !== null) {
        throw new Error(`Server failed: ${stderr}`)
      }

      if (stdout.includes('Server running on port 3002')) break
      await delay(150)
    }

    assert.ok(
      stdout.includes('Server running on port 3002'),
      'Test server did not start'
    )

    console.log('\n===== FULL PART 3A AUDIT =====\n')

    // Exercise 3.1
    assert.equal(pkg.scripts.start, 'node index.js')
    assert.equal(pkg.scripts.dev, 'node --watch index.js')

    const ignore = fs.readFileSync('.gitignore', 'utf8')
    assert.match(ignore, /^node_modules$/m)

    let response = await fetch(`${base}/api/persons`)
    let persons = await response.json()

    assert.equal(response.status, 200)
    assert.equal(persons.length, 4)
    assert.equal(persons[0].name, 'Arto Hellas')
    pass('3.1 - Phonebook backend and npm scripts')

    // Exercise 3.2
    response = await fetch(`${base}/info`)
    const info = await response.text()

    assert.equal(response.status, 200)
    assert.match(info, /Phonebook info/)
    assert.match(info, /Phonebook has info for 4 people/)
    pass('3.2 - Phonebook information and timestamp')

    // Exercise 3.3
    response = await fetch(`${base}/api/persons/1`)
    let person = await response.json()

    assert.equal(response.status, 200)
    assert.equal(person.name, 'Arto Hellas')

    response = await fetch(`${base}/api/persons/999999`)
    assert.equal(response.status, 404)

    const missing = await response.json()
    assert.equal(missing.error, 'person not found')
    pass('3.3 - Get person by ID and 404 handling')

    // Exercise 3.4
    response = await fetch(`${base}/api/persons/4`, {
      method: 'DELETE'
    })

    assert.equal(response.status, 204)

    response = await fetch(`${base}/api/persons/4`)
    assert.equal(response.status, 404)
    pass('3.4 - Delete person and verify removal')

    // Exercise 3.5
    const newPerson = {
      name: 'FSO Full Audit 3a',
      number: '777-123456'
    }

    response = await fetch(`${base}/api/persons`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newPerson)
    })

    assert.equal(response.status, 201)

    const created = await response.json()
    assert.equal(created.name, newPerson.name)
    assert.equal(created.number, newPerson.number)
    assert.match(created.id, /^\d+$/)

    pass('3.5 - Create person with generated ID')

    // Exercise 3.6 - Duplicate
    response = await fetch(`${base}/api/persons`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(newPerson)
    })

    assert.equal(response.status, 400)
    assert.equal((await response.json()).error, 'name must be unique')

    // Missing name
    response = await fetch(`${base}/api/persons`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ number: '123456' })
    })

    assert.equal(response.status, 400)

    // Missing number
    response = await fetch(`${base}/api/persons`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'Invalid Person' })
    })

    assert.equal(response.status, 400)
    pass('3.6 - Duplicate and missing data validation')

    // Exercise 3.7 - Morgan tiny base format
    assert.ok(source.includes('const morgan = require(\'morgan\')'))

    assert.ok(
      source.includes(':method :url :status :res[content-length] - :response-time ms')
    )

    assert.match(stdout, /GET \/api\/persons 200/)
    pass('3.7 - Morgan tiny-style request logging')

    // Exercise 3.8 - Custom token and JSON.stringify
    assert.ok(source.includes('morgan.token(\'post-data\''))
    assert.ok(source.includes('JSON.stringify(request.body)'))
    assert.ok(source.includes(':post-data'))

    await delay(250)

    const postLog = stdout.split(/\r?\n/).find(line => line.includes('POST /api/persons 201'))

    assert.ok(postLog && postLog.includes(newPerson.name) && postLog.includes(newPerson.number),
      'POST body not found in Morgan output')

    pass('3.8 - Morgan custom token and POST body logging')

    // Unknown route check
    response = await fetch(`${base}/unknown-route`)
    assert.equal(response.status, 404)
    pass('Additional - Unknown endpoint handling')

    console.log('\n===== MORGAN LOG SAMPLE =====\n')
    console.log(stdout.trim())

    console.log('\n================================')
    console.log('RESULT: 8 / 8 EXERCISES PASSED')
    console.log('PART 3A AUDIT: SUCCESS')
    console.log('================================')

  } catch (error) {
    console.error('\nAUDIT FAILED:', error.message)
    console.error('\nSERVER OUTPUT:\n', stdout)
    console.error('\nSERVER ERRORS:\n', stderr)
    process.exitCode = 1

  } finally {
    if (server.exitCode === null) {
      const closed = new Promise(resolve => {
        server.once('close', resolve)
      })

      server.kill()
      await Promise.race([closed, delay(1500)])
    }
  }
}

main().catch(error => {
  console.error(error)
  process.exitCode = 1
})