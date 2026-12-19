<script setup lang="ts">
import { useRouter } from 'vue-router'
import type { TodoItem } from '@/types/dashboard'

/** 仪表盘模式 · 待办列表：点击条目跳转 route；空 → 空态 */
const props = defineProps<{ items: TodoItem[] }>()
const router = useRouter()

function onJump(it: TodoItem) {
  if (it.route) void router.push(it.route)
}
</script>

<template>
  <section class="todos-panel">
    <h3>待办事项</h3>
    <ul v-if="props.items.length > 0" class="todos">
      <li v-for="it in items" :key="it.id">
        <button type="button" class="todo" @click="onJump(it)">
          <span class="t">{{ it.title }}</span>
          <time v-if="it.dueAt" class="due">{{ it.dueAt }}</time>
        </button>
      </li>
    </ul>
    <el-empty v-else description="暂无待办" :image-size="60" />
  </section>
</template>

<style scoped>
.todos-panel {
  padding: var(--erp-space-md);
  background: var(--erp-bg-card);
  border: 1px solid var(--erp-border-color);
  border-radius: var(--erp-radius-md);
}

.todos-panel h3 {
  margin: 0 0 var(--erp-space-sm);
  font-size: var(--erp-font-size-lg);
  color: var(--erp-text-primary);
}

.todos {
  margin: 0;
  padding: 0;
  list-style: none;
}

.todo {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--erp-space-sm);
  width: 100%;
  padding: var(--erp-space-sm) var(--erp-space-xs);
  font: inherit;
  text-align: left;
  color: var(--erp-text-primary);
  background: transparent;
  border: none;
  border-bottom: 1px solid var(--erp-border-color);
  border-radius: var(--erp-radius-sm);
  cursor: pointer;
}

.todo:hover {
  color: var(--erp-color-primary);
}

.due {
  font-size: var(--erp-font-size-sm);
  color: var(--erp-text-secondary);
  white-space: nowrap;
}
</style>
