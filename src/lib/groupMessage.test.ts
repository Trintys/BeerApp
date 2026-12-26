import { describe, expect, test } from 'vitest'
import { audience, clampMessage, groupMessageInPush, messageLength } from './groupMessage'

const people = [
  { id: 'billis', displayName: 'Billis' },
  { id: 'nikos', displayName: 'Nikos' },
  { id: 'pavlos', displayName: 'Pavlos' },
]

describe('who a message would reach', () => {
  test('counts phones once, people with a phone, and names the rest', () => {
    const devices = [
      { uid: 'me', personId: 'billis', fcmToken: 'a' },
      { uid: 'b2', personId: 'billis', fcmToken: 'a' },
      { uid: 'n', personId: 'nikos', fcmToken: 'b' },
      { uid: 'n-old', personId: 'nikos', fcmToken: null },
      { uid: 'p', personId: 'pavlos', fcmToken: null },
    ]
    expect(audience(people, devices, 'me')).toEqual({
      phones: 2,
      peopleOn: 2,
      people: 3,
      offNames: ['Pavlos'],
      includesMe: true,
    })
  })

  test("doesn't say the sender is included when their phone has notifications off", () => {
    const devices = [{ uid: 'me', personId: 'billis', fcmToken: null }]
    expect(audience(people.slice(0, 1), devices, 'me').includesMe).toBe(false)
  })
})

describe('the 140 character limit', () => {
  test('counts an emoji as one', () => {
    expect(messageLength('beer 🍺')).toBe(6)
  })

  test('cuts off the rest without splitting an emoji', () => {
    expect(clampMessage('🍺'.repeat(141))).toBe('🍺'.repeat(140))
    expect(clampMessage('short')).toBe('short')
  })
})

describe('what the service worker shows for a push', () => {
  test('a group message', () => {
    const payload = { data: { kind: 'group-message', title: 'Happy New Beer', body: 'Add your beers' } }
    expect(groupMessageInPush(payload)).toEqual({ title: 'Happy New Beer', body: 'Add your beers' })
  })

  test('nothing for the recap push or junk, which Firebase handles as before', () => {
    expect(groupMessageInPush({ notification: { title: 'Happy New Beer' }, data: { recap: '2027' } })).toBeNull()
    expect(groupMessageInPush({ data: { kind: 'group-message' } })).toBeNull()
    expect(groupMessageInPush(null)).toBeNull()
    expect(groupMessageInPush('text')).toBeNull()
  })
})
