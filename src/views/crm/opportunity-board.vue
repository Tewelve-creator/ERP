<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { ElMessage } from 'element-plus'
import {
  getOpportunities,
  moveOpportunity,
  OPPORTUNITY_STAGES,
  type Opportunity,
} from '@/api/crm'
import { useUserStore } from '@/stores/user'

/**
 * CRM · 商机看板（P1 简化：5 阶段列，卡片「→ 推进」单步移动，列头计数与金额合计）。
 * NG3：不含营销自动化。
 */
const user = useUserStore()
const ops = ref<Opportunity[]>([])
const loading = ref(true)

const byStage = computed(() => {
  const m = new Map<Opportunity['stage'], Opportunity[]>()
  for (const s of OPPORTUNITY_STAGES) m.set(s, [])
  for (const o of ops.value) m.get(o.stage)?.push(o)
  return m
})

function stageSum(list: Opportunity[]): number {
  return list.reduce((s, o) => s + o.amount, 0)
}

async function onMove(o: Opportunity) {
  try {
    const updated = await moveOpportunity(o.id, 'next')
    const idx = ops.value.findIndex((x) => x.id === o.id)
    if (idx !== -1) ops.value[idx] = updated
    ElMessage.success(`「${o.name}」已推进至「${updated.stage}」`)
  } catch (e) {
    ElMessage.error((e as Error).message)
  }
}

onMounted(async () => {
  try {
    ops.value = await getOpportunities()
  } finally {
    loading.value = false
  }
})
</script>

<template>
  <div class="page">
    <el-alert type="info" :closable="false" show-icon>
      <template #title>
        商机五阶段看板（P1 简化）：卡片仅支持单步推进（→），赢单为终阶段；
        营销自动化不在本原型范围（NG3）。报价单演示入口：全局搜索「BJ-」。
      </template>
    </el-alert>

    <el-skeleton v-if="loading" :rows="8" animated />
    <div v-else class="board">
      <section v-for="s in OPPORTUNITY_STAGES" :key="s" class="col">
        <header class="col-head">
          <strong>{{ s }}</strong>
          <span class="meta">
            {{ (byStage.get(s) ?? []).length }} 个 ·
            ￥{{ stageSum(byStage.get(s) ?? []).toLocaleString() }}
          </span>
        </header>

        <article v-for="o in byStage.get(s)" :key="o.id" class="opp-card">
          <div class="opp-name">{{ o.name }}</div>
          <div class="opp-cus">{{ o.customerName }}</div>
          <div class="opp-row">
            <span class="amount">￥{{ o.amount.toLocaleString() }}</span>
            <el-tag size="small" effect="plain" :type="o.winRate >= 0.7 ? 'success' : 'info'">
              赢率 {{ Math.round(o.winRate * 100) }}%
            </el-tag>
          </div>
          <footer class="opp-foot">
            <span class="owner">{{ o.owner }}</span>
            <el-tooltip
              v-if="s !== '赢单'"
              :content="user.isReadonly ? '只读角色' : ''"
              :disabled="!user.isReadonly"
            >
              <el-button size="small" :disabled="user.isReadonly" @click="onMove(o)">
                → 推进
              </el-button>
            </el-tooltip>
            <el-tag v-else type="success" size="small" effect="dark">已赢单</el-tag>
          </footer>
        </article>

        <el-empty v-if="!(byStage.get(s) ?? []).length" description="暂无商机" :image-size="40" />
      </section>
    </div>
  </div>
</template>

<style scoped>
.page {
  display: flex;
  flex-direction: column;
  gap: var(--erp-space-md);
}

.board {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: var(--erp-space-md);
  align-items: start;
}

.col {
  display: flex;
  flex-direction: column;
  gap: var(--erp-space-sm);
  padding: var(--erp-space-sm);
  background: var(--el-fill-color-lighter);
  border-radius: var(--erp-radius-md);
  min-height: 200px;
}

.col-head {
  display: flex;
  flex-direction: column;
  gap: 2px;
  padding: var(--erp-space-xs) var(--erp-space-sm);
}

.col-head strong {
  color: var(--erp-text-primary);
}

.meta {
  font-size: var(--erp-font-size-sm);
  color: var(--erp-text-secondary);
}

.opp-card {
  display: flex;
  flex-direction: column;
  gap: var(--erp-space-xs);
  padding: var(--erp-space-sm);
  background: var(--erp-bg-card);
  border: 1px solid var(--erp-border-color);
  border-radius: var(--erp-radius-sm, 4px);
}

.opp-name {
  font-weight: 600;
  color: var(--erp-text-primary);
  line-height: 1.4;
}

.opp-cus {
  font-size: var(--erp-font-size-sm);
  color: var(--erp-text-secondary);
}

.opp-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--erp-space-xs);
}

.amount {
  font-weight: 600;
  color: var(--erp-color-danger, #f56c6c);
}

.opp-foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--erp-space-xs);
}

.owner {
  font-size: var(--erp-font-size-sm);
  color: var(--erp-text-secondary);
}

@media (max-width: 1200px) {
  .board {
    grid-template-columns: repeat(2, 1fr);
  }
}
</style>
