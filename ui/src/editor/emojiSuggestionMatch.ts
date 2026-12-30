export interface EmojiSuggestionMatch {
  query: string
  range: {
    from: number
    to: number
  }
  text: string
}

export const findEmojiSuggestionTextMatch = (
  textBefore: string,
  cursorPosition: number,
): EmojiSuggestionMatch | null => {
  // Allow CJK and common symbol chars so that kaomoji can be searched by Chinese keywords
  const match = textBefore.match(/(^|\s)(:([a-zA-Z0-9_+\-\u3400-\u9fff]*))$/)
  if (!match) {
    return null
  }

  const text = match[2]!
  return {
    query: match[3]!,
    range: {
      from: cursorPosition - text.length,
      to: cursorPosition,
    },
    text,
  }
}
