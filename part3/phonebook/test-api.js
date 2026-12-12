const assert = require('node:assert/strict')

const baseUrl = process.env.TEST_API_URL || 'http://localhost:3001/api/persons'
const serverRoot = baseUrl.replace(/\/api\/persons\/?$/, '')

const send = async (url, method = 'GET', body) => {
  const options = { method, headers: {} }

  if (body !== undefined) {
    options.headers['Content-Type'] = 'application/json'
    options.body = JSON.stringify(body)
  }

  return fetch(url, options)
}

const main = async () => {
  let createdId

  try {
    console.log('\n===== FULL PART 3 PHONEBOOK API TESTS =====')

    const allResponse = await send(baseUrl)
    assert.equal(allResponse.status, 200)
    assert.ok(Array.isArray(await allResponse.json()))
    console.log('GET all persons: PASS')

    const uniqueName = `FSO Test ${Date.now()}`
    const createResponse = await send(baseUrl, 'POST', {
      name: uniqueName,
      number: '040-123456'
    })

    assert.equal(createResponse.status, 201)
    const created = await createResponse.json()
    createdId = created.id
    assert.ok(createdId)
    console.log('POST valid person: PASS')

    const oneResponse = await send(`${baseUrl}/${createdId}`)
    assert.equal(oneResponse.status, 200)
    assert.equal((await oneResponse.json()).name, uniqueName)
    console.log('GET one person: PASS')

    const duplicateResponse = await send(baseUrl, 'POST', {
      name: uniqueName.toUpperCase(),
      number: '050-123456'
    })
    assert.equal(duplicateResponse.status, 400)
    console.log('Reject duplicate name: PASS')

    const shortNameResponse = await send(baseUrl, 'POST', {
      name: 'Al',
      number: '040-123456'
    })
    assert.equal(shortNameResponse.status, 400)
    console.log('Reject name shorter than 3 characters: PASS')

    const invalidNumberResponse = await send(baseUrl, 'POST', {
      name: `Invalid Number ${Date.now()}`,
      number: '1-22334455'
    })
    assert.equal(invalidNumberResponse.status, 400)
    console.log('Reject invalid phone number: PASS')

    const updateResponse = await send(`${baseUrl}/${createdId}`, 'PUT', {
      name: uniqueName,
      number: '050-1234567'
    })
    assert.equal(updateResponse.status, 200)
    assert.equal((await updateResponse.json()).number, '050-1234567')
    console.log('PUT valid update: PASS')

    const invalidUpdateResponse = await send(`${baseUrl}/${createdId}`, 'PUT', {
      name: uniqueName,
      number: '1-123456'
    })
    assert.equal(invalidUpdateResponse.status, 400)
    console.log('PUT rejects invalid number: PASS')

    const infoResponse = await send(`${serverRoot}/info`)
    assert.equal(infoResponse.status, 200)
    assert.match(await infoResponse.text(), /Phonebook has info for/)
    console.log('GET /info: PASS')

    const invalidIdResponse = await send(`${baseUrl}/not-a-mongodb-id`)
    assert.equal(invalidIdResponse.status, 400)
    console.log('Reject malformed ID: PASS')

    const missingIdResponse = await send(`${baseUrl}/000000000000000000000000`)
    assert.equal(missingIdResponse.status, 404)
    console.log('Return 404 for missing person: PASS')

    const unknownResponse = await send(`${serverRoot}/api/unknown-route`)
    assert.equal(unknownResponse.status, 404)
    console.log('Unknown API endpoint: PASS')

    const deleteResponse = await send(`${baseUrl}/${createdId}`, 'DELETE')
    assert.equal(deleteResponse.status, 204)
    createdId = undefined
    console.log('DELETE person: PASS')

    const deletedResponse = await send(`${baseUrl}/${created.id}`)
    assert.equal(deletedResponse.status, 404)
    console.log('GET deleted person returns 404: PASS')

    const homeResponse = await send(serverRoot)
    assert.equal(homeResponse.status, 200)
    assert.match(await homeResponse.text(), /id="root"/)
    console.log('Production React app served by Express: PASS')

    console.log('\nALL COMBINED API TESTS PASSED!')
  } finally {
    if (createdId) {
      await send(`${baseUrl}/${createdId}`, 'DELETE').catch(() => {})
    }
  }
}

main().catch(error => {
  console.error('\nTEST FAILED:', error.message)
  process.exitCode = 1
})