import { kcanotifyGameData, version } from '../../build/kcanotifyGamedata'

test('should Kcanotify Game data version correct', () => {
  expect(version).toMatchInlineSnapshot(`"2026112501"`)

  // Language packs can change independently of kcadata_version.
  const commit = process.env.KCANOTIFY_QUEST_COMMIT
  if (commit) {
    expect(commit).toMatchInlineSnapshot(
      `"3a537e24318ad4b75b5ab869b6441987147a7d39"`,
    )
  }
})

describe('should format correct', () => {
  kcanotifyGameData.forEach((data) => {
    test(`${data.key} key format`, () => {
      Object.keys(data.res).forEach((key) => {
        // gameId should not extra space
        expect(key.trim()).toEqual(key)
        // gameId should be number
        expect(String(+key)).toEqual(key)
      })
    })
  })
})
