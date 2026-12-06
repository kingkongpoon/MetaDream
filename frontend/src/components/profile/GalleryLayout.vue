<script setup lang="ts">
export interface GalleryOption {
  label: string
  value: string
}

withDefaults(
  defineProps<{
    title: string
    linkText?: string
    linkTo?: string
    segments?: GalleryOption[]
    activeSegment?: string
    tabs?: GalleryOption[]
    activeTab?: string
  }>(),
  {
    linkText: '',
    linkTo: '',
    segments: () => [],
    activeSegment: '',
    tabs: () => [],
    activeTab: '',
  },
)

const emit = defineEmits<{
  'update:activeSegment': [value: string]
  'update:activeTab': [value: string]
}>()
</script>

<template>
  <section class="gallery">
    <header class="gallery__head">
      <h1 class="gallery__title">{{ title }}</h1>
      <RouterLink v-if="linkText && linkTo" class="gallery__link" :to="linkTo">
        {{ linkText }}
      </RouterLink>
      <slot name="header-actions" />
    </header>

    <div v-if="segments.length" class="gallery__segments" role="tablist" aria-label="视图切换">
      <button
        v-for="segment in segments"
        :key="segment.value"
        class="gallery__segment"
        :class="{ 'is-active': segment.value === activeSegment }"
        type="button"
        role="tab"
        :aria-selected="segment.value === activeSegment"
        @click="emit('update:activeSegment', segment.value)"
      >
        {{ segment.label }}
      </button>
    </div>

    <div class="gallery__toolbar">
      <div class="gallery__tabs" role="tablist" aria-label="分类筛选">
        <button
          v-for="tab in tabs"
          :key="tab.value"
          class="gallery__tab"
          :class="{ 'is-active': tab.value === activeTab }"
          type="button"
          role="tab"
          :aria-selected="tab.value === activeTab"
          @click="emit('update:activeTab', tab.value)"
        >
          {{ tab.label }}
        </button>
      </div>

      <div class="gallery__actions">
        <slot name="actions" />
      </div>
    </div>

    <div class="gallery__body">
      <slot />
    </div>
  </section>
</template>

<style scoped>
.gallery {
  width: 100%;
  min-width: 0;
  container-type: inline-size;
}

.gallery__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
  margin-bottom: 18px;
}

.gallery__title {
  font-size: 22px;
  font-weight: 600;
  letter-spacing: -0.01em;
  color: rgba(255, 255, 255, 0.96);
}

.gallery__link {
  flex: none;
  font-size: 12.5px;
  color: rgba(255, 255, 255, 0.52);
  transition: color 0.18s ease;
}

.gallery__link:hover {
  color: #fff;
}

.gallery__segments {
  display: inline-flex;
  gap: 2px;
  padding: 3px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.06);
}

.gallery__segment {
  min-width: 112px;
  padding: 7px 22px;
  border-radius: 999px;
  font-size: 12.5px;
  font-weight: 500;
  color: rgba(255, 255, 255, 0.5);
  white-space: nowrap;
  text-align: center;
  transition: background 0.18s ease, color 0.18s ease;
}

.gallery__segment:hover {
  color: rgba(255, 255, 255, 0.82);
}

.gallery__segment.is-active {
  background: rgba(255, 255, 255, 0.16);
  color: #fff;
  box-shadow: inset 0 1px 0 rgba(255, 255, 255, 0.08);
}

.gallery__toolbar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 18px;
  margin: 20px 0 16px;
}

.gallery__tabs {
  display: flex;
  min-width: 0;
  align-items: center;
  gap: 2px;
  overflow-x: auto;
  scrollbar-width: none;
}

.gallery__tabs::-webkit-scrollbar {
  display: none;
}

.gallery__tab {
  flex: none;
  padding: 6px 12px;
  border-radius: 8px;
  font-size: 13px;
  color: rgba(255, 255, 255, 0.54);
  white-space: nowrap;
  transition: background 0.18s ease, color 0.18s ease;
}

.gallery__tab:hover {
  background: rgba(255, 255, 255, 0.06);
  color: rgba(255, 255, 255, 0.86);
}

.gallery__tab.is-active {
  background: rgba(255, 255, 255, 0.12);
  color: #fff;
}

.gallery__actions {
  display: flex;
  flex: none;
  align-items: center;
  gap: 6px;
}

.gallery__body {
  display: grid;
  grid-template-columns: minmax(0, 1fr);
  gap: 20px;
}

@container (min-width: 560px) {
  .gallery__body {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}

@container (min-width: 900px) {
  .gallery__body {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
}

@container (min-width: 1400px) {
  .gallery__body {
    grid-template-columns: repeat(4, minmax(0, 1fr));
  }
}

@media (max-width: 640px) {
  .gallery__head {
    margin-bottom: 14px;
  }

  .gallery__title {
    font-size: 19px;
  }

  .gallery__segment {
    padding: 6px 16px;
  }

  .gallery__toolbar {
    flex-wrap: wrap;
    gap: 10px;
    margin: 16px 0 14px;
  }

  .gallery__actions {
    width: 100%;
    justify-content: flex-end;
  }
}
</style>
