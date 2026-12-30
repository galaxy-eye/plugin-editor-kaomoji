import { describe, expect, it } from 'vitest'
import { emojiCategories, tipTapEmojis } from './emojiData'

describe('kaomoji data', () => {
  it('restores the compact catalogue without duplicating category entries', () => {
    expect(tipTapEmojis).toHaveLength(488)
    expect(emojiCategories).toHaveLength(23)
    expect(emojiCategories.flatMap((category) => category.emojis)).toHaveLength(488)
    expect(new Set(tipTapEmojis.map((emoji) => emoji.name)).size).toBe(488)
    expect(emojiCategories.every((category) => category.emojis.every(Boolean))).toBe(true)
  })
})
