<script lang="ts" setup>
import type { Editor } from '@halo-dev/richtext-editor'
import { computed, ref, watch } from 'vue'
import { emojiCategories, type EmojiCategory } from './emojiData'
import type { EmojiItem } from './emojiExtension'

const props = defineProps<{
  command: (item: EmojiItem) => void
  editor: Editor
  query: string
  showAllOnEmpty?: boolean
}>()

// Approximate chips per row, used only for up/down keyboard navigation.
const COLUMNS = 5

const selectedIndex = ref(0)

const searchEmojisByCategory = (query: string, showAllOnEmpty = false): EmojiCategory[] => {
  const trimmedQuery = query.trim()
  if (!trimmedQuery) {
    if (showAllOnEmpty) {
      return emojiCategories.map((category) => ({
        id: category.id,
        name: category.name,
        emojis: category.emojis,
      }))
    }
    return []
  }

  const lowerQuery = trimmedQuery.toLowerCase()
  const results: EmojiCategory[] = []

  for (const category of emojiCategories) {
    const matchedEmojis = category.emojis.filter((emoji) => {
      if (emoji.name.toLowerCase().includes(lowerQuery)) {
        return true
      }

      if (emoji.shortcodes.some((code) => code.toLowerCase().includes(lowerQuery))) {
        return true
      }

      if (emoji.tags && emoji.tags.some((tag) => tag.toLowerCase().includes(lowerQuery))) {
        return true
      }

      return false
    })

    if (matchedEmojis.length > 0) {
      results.push({
        id: category.id,
        name: category.name,
        emojis: matchedEmojis,
      })
    }
  }

  return results
}

const categoriesWithEmojis = computed(() =>
  searchEmojisByCategory(props.query, props.showAllOnEmpty),
)

// Flatten the filtered results into a single list, remembering each item's category index.
const flatEmojis = computed(() => {
  const flat: { categoryIndex: number; emoji: EmojiItem }[] = []
  categoriesWithEmojis.value.forEach((category, categoryIndex) => {
    category.emojis.forEach((emoji) => {
      flat.push({ categoryIndex, emoji })
    })
  })
  return flat
})

// Offsets so we can map a flattened index back to a (category, item) pair.
const offsets = computed(() => {
  const result: number[] = []
  let acc = 0
  categoriesWithEmojis.value.forEach((category) => {
    result.push(acc)
    acc += category.emojis.length
  })
  return result
})

const total = computed(() => flatEmojis.value.length)

watch(categoriesWithEmojis, () => {
  selectedIndex.value = 0
})

const clampIndex = (index: number) => {
  const max = total.value - 1
  if (max < 0) {
    return 0
  }
  return Math.max(0, Math.min(index, max))
}

const selectEmoji = (emoji: EmojiItem) => {
  props.command(emoji)
}

const move = (delta: number) => {
  if (total.value === 0) {
    return
  }
  selectedIndex.value = clampIndex(selectedIndex.value + delta)
}

const onKeyDown = (event: KeyboardEvent) => {
  if (event.key === 'ArrowUp') {
    move(-COLUMNS)
    return true
  }

  if (event.key === 'ArrowDown') {
    move(COLUMNS)
    return true
  }

  if (event.key === 'ArrowLeft') {
    move(-1)
    return true
  }

  if (event.key === 'ArrowRight') {
    move(1)
    return true
  }

  if (event.key === 'Enter') {
    const current = flatEmojis.value[selectedIndex.value]
    if (current) {
      selectEmoji(current.emoji)
    }
    return true
  }

  return false
}

const isEmojiSelected = (categoryIndex: number, emojiIndex: number): boolean => {
  const flatIndex = (offsets.value[categoryIndex] ?? 0) + emojiIndex
  return flatIndex === selectedIndex.value
}

const scrollToSelected = () => {
  const selected = document.querySelector('.emoji-item--selected')
  if (selected) {
    selected.scrollIntoView({ block: 'nearest', inline: 'nearest' })
  }
}

watch(selectedIndex, () => {
  setTimeout(() => {
    scrollToSelected()
  }, 0)
})

defineExpose({
  onKeyDown,
})
</script>

<template>
  <div class="emoji-picker">
    <div v-if="categoriesWithEmojis.length === 0" class="emoji-picker-empty">
      <span>未找到颜文字</span>
    </div>
    <div v-else class="emoji-picker-content">
      <div
        v-for="(category, categoryIndex) in categoriesWithEmojis"
        :key="category.id"
        class="emoji-category"
      >
        <div class="emoji-category-title">{{ category.name }}</div>
        <div class="emoji-grid">
          <button
            v-for="(emoji, emojiIndex) in category.emojis"
            :key="emoji.name"
            type="button"
            class="emoji-item"
            :class="{ 'emoji-item--selected': isEmojiSelected(categoryIndex, emojiIndex) }"
            :title="emoji.tags?.join(' / ') || emoji.name"
            @click="selectEmoji(emoji)"
          >
            {{ emoji.emoji }}
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<style lang="scss" scoped>
@layer halo-plugins.editor-kaomoji {
  .emoji-picker {
    box-sizing: border-box;
    width: 408px;
    max-width: calc(100vw - 16px);
    max-height: 380px;
    overflow: hidden;
    color: var(--ui-color-foreground);
    background: var(--ui-color-surface-elevated);
    border: 1px solid var(--ui-color-border);
    border-radius: var(--ui-radius-lg);
    box-shadow: var(--ui-shadow-lg);

    &-empty {
      padding: 24px;
      color: var(--ui-color-foreground-muted);
      font-size: var(--ui-control-font-size-md);
      line-height: var(--ui-control-line-height-md);
      text-align: center;
    }

    &-content {
      max-height: 380px;
      padding: 8px 6px;
      overflow-y: auto;
    }
  }

  .emoji-category {
    margin-bottom: 16px;

    &:last-child {
      margin-bottom: 8px;
    }

    &-title {
      padding: 8px 12px 4px;
      color: var(--ui-color-foreground-secondary);
      font-size: var(--ui-control-font-size-xs);
      font-weight: 600;
      line-height: var(--ui-control-line-height-xs);
    }
  }

  .emoji-grid {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
    padding: 0 6px;
  }

  .emoji-item {
    display: inline-flex;
    align-items: center;
    flex: 0 0 auto;
    max-width: 100%;
    padding: 3px 6px;
    color: inherit;
    font-size: 14px;
    line-height: 1.5;
    white-space: nowrap;
    background: transparent;
    border: none;
    border-radius: var(--ui-radius);
    cursor: pointer;
    transition: background-color 0.12s ease;

    &:hover {
      background-color: var(--ui-color-surface-hover);
    }

    &--selected,
    &--selected:hover {
      background-color: var(--ui-color-surface-selected);
    }

    &:active {
      background-color: var(--ui-color-surface-pressed);
      transform: scale(0.97);
    }
  }

  .emoji-picker-content::-webkit-scrollbar {
    width: var(--ui-scrollbar-size);
  }

  .emoji-picker-content::-webkit-scrollbar-track {
    background: transparent;
  }

  .emoji-picker-content::-webkit-scrollbar-thumb {
    background: var(--ui-scrollbar-thumb);
    border: 2px solid var(--ui-color-surface-elevated);
    border-radius: var(--ui-radius-sm);

    &:hover {
      background: var(--ui-scrollbar-thumb-hover);
    }
  }
}
</style>