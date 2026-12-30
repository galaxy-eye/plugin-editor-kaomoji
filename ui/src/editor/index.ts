import type { Editor, ExtensionOptions, Range } from '@halo-dev/richtext-editor'
import { markRaw } from 'vue'
import StreamlineColorSmileyEmojiTerrified from '~icons/streamline-color/smiley-emoji-terrified'
import { tipTapEmojis } from './emojiData'
import TipTapEmoji, { type EmojiOptions, type EmojiStorage } from './emojiExtension'
import { createEmojiSuggestion } from './suggestion'

export interface ExtendedEmojiStorage {
  commandMenuTriggered?: boolean
}

export const ExtensionEmoji = TipTapEmoji.configure({
  emojis: tipTapEmojis,
  enableEmoticons: false,
  suggestion: createEmojiSuggestion(),
  HTMLAttributes: {
    class: 'kaomoji-node',
  },
}).extend<EmojiOptions & ExtensionOptions, EmojiStorage & ExtendedEmojiStorage>({
  addStorage() {
    return {
      ...this.parent?.(),
      // 需要通过命令菜单触发时，设置为 true
      commandMenuTriggered: false,
    } as EmojiStorage & ExtendedEmojiStorage
  },

  addOptions() {
    return {
      ...this.parent?.(),
      getCommandMenuItems: () => {
        return {
          priority: 120,
          icon: markRaw(StreamlineColorSmileyEmojiTerrified),
          title: '颜文字',
          keywords: ['颜文字', '表情', 'yanwenzi', 'emoji', 'biaoqing'],
          command: ({ editor, range }: { editor: Editor; range: Range }) => {
            const emojiStorage = editor.storage.emoji as ExtendedEmojiStorage
            emojiStorage.commandMenuTriggered = true
            editor.chain().focus().deleteRange(range).insertContent(':').run()

            setTimeout(() => {
              emojiStorage.commandMenuTriggered = false
            }, 100)
          },
        }
      },
    } as EmojiOptions & ExtensionOptions
  },
})
