<script setup lang="ts">
import { useRouter } from 'vue-router'
import { useTabsStore } from '@/stores/tabs'

const tabs = useTabsStore()
const router = useRouter()

function onClose(path: string) {
  const next = tabs.closeTab(path)
  if (next) router.push(next)
}
</script>

<template>
  <nav class="tabs" aria-label="打开的页签">
    <el-tag
      v-for="t in tabs.tabs"
      :key="t.path"
      class="tab"
      :type="t.path === tabs.activePath ? 'primary' : 'info'"
      :effect="t.path === tabs.activePath ? 'dark' : 'plain'"
      :closable="t.path !== '/workbench'"
      role="tab"
      :aria-selected="t.path === tabs.activePath"
      tabindex="0"
      @click="router.push(t.path)"
      @keydown.enter="router.push(t.path)"
      @close="onClose(t.path)"
    >
      {{ t.title }}
    </el-tag>
  </nav>
</template>

<style scoped>
.tabs {
  display: flex;
  align-items: center;
  gap: var(--erp-space-sm);
  min-height: var(--erp-tabs-height);
  overflow-x: auto;
}

.tab {
  cursor: pointer;
  flex-shrink: 0;
}
</style>
