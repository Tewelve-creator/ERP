<script setup lang="ts">
import { nextTick, ref } from 'vue'
import { useRouter } from 'vue-router'
import { searchAll, type SearchHit } from '@/api/search'

const router = useRouter()
const keyword = ref('')

const TYPE_LABEL: Record<SearchHit['type'], string> = {
  doc: '单据',
  customer: '客户',
  supplier: '供应商',
  material: '物料',
}
const TYPE_TAG: Record<SearchHit['type'], 'primary' | 'success' | 'warning' | 'info'> = {
  doc: 'primary',
  customer: 'success',
  supplier: 'warning',
  material: 'info',
}

/** 无匹配哨兵（route 为空 → 不可跳转）：不依赖 EP 版本相关的 #empty 插槽 */
const EMPTY_HIT: SearchHit = { type: 'doc', label: '未找到相关内容', route: '' }

// 插槽 item 为 any：经类型化辅助函数取值，避免 strict 下 any 索引报错
function tagOf(t: unknown): 'primary' | 'success' | 'warning' | 'info' {
  return TYPE_TAG[t as SearchHit['type']]
}
function labelOf(t: unknown): string {
  return TYPE_LABEL[t as SearchHit['type']]
}

async function querySearch(q: string, cb: (hits: SearchHit[]) => void) {
  const hits = await searchAll(q)
  cb(q.trim() && hits.length === 0 ? [EMPTY_HIT] : hits)
}

function onSelect(hit: SearchHit) {
  void nextTick(() => {
    keyword.value = ''
  })
  if (hit.route) router.push(hit.route)
}
</script>

<template>
  <el-autocomplete
    v-model="keyword"
    class="search"
    value-key="label"
    :fetch-suggestions="querySearch"
    :debounce="300"
    :trigger-on-focus="false"
    placeholder="搜索单据号 / 客户 / 物料 / 供应商"
    clearable
    aria-label="全局搜索"
    @select="onSelect"
  >
    <template #prefix>
      <el-icon><component :is="'Search'" /></el-icon>
    </template>
    <template #default="{ item }">
      <span v-if="!item.route" class="empty">{{ item.label }}</span>
      <div v-else class="hit">
        <el-tag size="small" :type="tagOf(item.type)">{{ labelOf(item.type) }}</el-tag>
        <span class="label">{{ item.label }}</span>
        <span v-if="item.sub" class="sub">{{ item.sub }}</span>
      </div>
    </template>
  </el-autocomplete>
</template>

<style scoped>
.search {
  width: min(420px, 100%);
}

.hit {
  display: flex;
  align-items: center;
  gap: var(--erp-space-sm);
}

.sub {
  margin-left: auto;
  font-size: var(--erp-font-size-sm);
  color: var(--erp-text-secondary);
}

.empty {
  font-size: var(--erp-font-size-sm);
  color: var(--erp-text-secondary);
}
</style>
