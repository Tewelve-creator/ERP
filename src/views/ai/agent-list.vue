<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getAgents, toggleAgent, type AgentInfo } from '@/api/ai'
import { useUserStore } from '@/stores/user'

/**
 * AI · 智能体管理（AI-202 首批 5 智能体，id 钉死；AI-204 停用立即停止产生新建议）。
 * 停用需二次确认；supplier-admission 卡片注明「仅建议，不直接准入（REQ-203）」。
 */
const user = useUserStore()
const agents = ref<AgentInfo[]>([])
const loading = ref(true)

onMounted(async () => {
  try {
    agents.value = await getAgents()
  } finally {
    loading.value = false
  }
})

async function onToggle(a: AgentInfo, enabled: boolean) {
  if (!enabled) {
    try {
      await ElMessageBox.confirm(
        '停用后该智能体立即停止产生新建议（AI-204），建议工作台与补货建议页将不再显示其建议。',
        `停用「${a.name}」？`,
        { type: 'warning', confirmButtonText: '确认停用', cancelButtonText: '取消' },
      )
    } catch {
      return // 取消：开关保持原状
    }
  }
  try {
    const updated = await toggleAgent(a.id, enabled)
    const idx = agents.value.findIndex((x) => x.id === a.id)
    if (idx !== -1) agents.value[idx] = updated
    ElMessage.success(enabled ? `${a.name} 已启用，恢复产生建议` : `${a.name} 已停用（AI-204）`)
  } catch (e) {
    ElMessage.error((e as Error).message)
  }
}
</script>

<template>
  <div class="page">
    <el-alert type="info" :closable="false" show-icon>
      <template #title>
        首批 5 个智能体（AI-202）：全部在授权范围（读/写边界）内工作，只产生<strong>建议</strong>不自动执行；
        资金类操作必须人工双人确认（REQ-203）；每次运行留痕，可在「运行审计」逐步回放（AI-204）。
      </template>
    </el-alert>

    <el-skeleton v-if="loading" :rows="6" animated />
    <div v-else class="grid">
      <article v-for="a in agents" :key="a.id" class="card" :class="{ off: !a.enabled }">
        <header class="head">
          <strong class="name">{{ a.name }}</strong>
          <el-tag v-if="!a.enabled" type="info" size="small">已停用</el-tag>
          <el-tag v-if="a.id === 'supplier-admission'" type="warning" size="small" effect="plain">
            仅建议，不直接准入（REQ-203）
          </el-tag>
          <span class="count">今日建议 {{ a.todayCount }} 条</span>
          <el-tooltip :content="user.isReadonly ? '只读角色' : ''" :disabled="!user.isReadonly">
            <span class="switch">
              <el-switch
                :model-value="a.enabled"
                :disabled="user.isReadonly"
                aria-label="启停智能体"
                @change="onToggle(a, Boolean($event))"
              />
            </span>
          </el-tooltip>
        </header>
        <p class="desc">{{ a.description }}</p>
        <p class="scope"><span class="scope-label">授权范围</span>{{ a.scope }}</p>
        <footer class="foot">
          <code class="agent-id">{{ a.id }}</code>
        </footer>
      </article>
    </div>
  </div>
</template>

<style scoped>
.page {
  display: flex;
  flex-direction: column;
  gap: var(--erp-space-md);
}

.grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(340px, 1fr));
  gap: var(--erp-space-md);
}

.card {
  display: flex;
  flex-direction: column;
  gap: var(--erp-space-sm);
  padding: var(--erp-space-md);
  background: var(--erp-bg-card);
  border: 1px solid var(--erp-border-color);
  border-radius: var(--erp-radius-md);
  transition: opacity 0.2s;
}

.card.off {
  opacity: 0.65;
}

.head {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: var(--erp-space-sm);
}

.name {
  font-size: var(--erp-font-size-lg);
  color: var(--erp-text-primary);
}

.count {
  margin-left: auto;
  font-size: var(--erp-font-size-sm);
  color: var(--erp-text-secondary);
}

.desc {
  margin: 0;
  color: var(--erp-text-primary);
  line-height: 1.6;
}

.scope {
  margin: 0;
  padding: var(--erp-space-sm);
  font-size: var(--erp-font-size-sm);
  color: var(--erp-text-secondary);
  background: var(--erp-bg-page, var(--el-fill-color-light));
  border-radius: var(--erp-radius-sm, 4px);
  line-height: 1.6;
}

.scope-label {
  display: inline-block;
  margin-right: var(--erp-space-xs);
  font-weight: 600;
  color: var(--erp-text-primary);
}

.foot {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.agent-id {
  font-size: var(--erp-font-size-sm);
  color: var(--erp-text-secondary);
}
</style>
