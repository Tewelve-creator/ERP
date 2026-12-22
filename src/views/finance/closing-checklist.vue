<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getClosingChecklist, type ChecklistItem } from '@/api/finance'
import { useUserStore } from '@/stores/user'

/** 财务 · 期末结账检查清单（FIN-004：存在未通过项时禁止结账） */
const user = useUserStore()

const items = ref<ChecklistItem[]>([])
const loading = ref(false)
const simulateAllPass = ref(false)

const effective = computed<ChecklistItem[]>(() =>
  simulateAllPass.value ? items.value.map((i) => ({ ...i, passed: true })) : items.value,
)
const failedCount = computed(() => effective.value.filter((i) => !i.passed).length)

onMounted(async () => {
  loading.value = true
  try {
    items.value = await getClosingChecklist('2026-12')
  } finally {
    loading.value = false
  }
})

async function onClosing() {
  if (failedCount.value > 0) {
    await ElMessageBox.alert(
      `存在 ${failedCount.value} 项未通过，禁止结账（FIN-004）：请先处理「${effective.value
        .filter((i) => !i.passed)
        .map((i) => i.name)
        .join('、')}」。`,
      '结账被拦截',
      { type: 'warning', confirmButtonText: '知道了' },
    )
    return
  }
  ElMessage.success('结账成功（原型演示）：期间 2026-12 已关闭，期初期末已结转')
}
</script>

<template>
  <div class="page">
    <div class="head">
      <h2>期末结账 · 2026 年 12 月</h2>
      <div class="actions">
        <span class="switch-label">模拟全部通过</span>
        <el-switch v-model="simulateAllPass" aria-label="模拟全部通过开关" />
        <el-tooltip content="只读角色" :disabled="!user.isReadonly">
          <el-button type="primary" :disabled="user.isReadonly" @click="onClosing">执行结账</el-button>
        </el-tooltip>
      </div>
    </div>

    <el-alert type="info" :closable="false" show-icon>
      <template #title>
        结账检查清单（FIN-004）：全部检查项通过后方可关闭期间；未过账单据、未对账项、未结转项都会被拦截。
      </template>
    </el-alert>

    <el-table v-loading="loading" :data="effective" border>
      <el-table-column prop="name" label="检查项" width="220" />
      <el-table-column prop="passed" label="结果" width="100" align="center">
        <template #default="{ row }">
          <el-tag :type="row.passed ? 'success' : 'danger'" size="small" effect="dark">
            {{ row.passed ? '✓ 通过' : '✗ 未通过' }}
          </el-tag>
        </template>
      </el-table-column>
      <el-table-column prop="detail" label="说明" />
      <template #empty>
        <el-empty description="暂无数据" :image-size="60" />
      </template>
    </el-table>
  </div>
</template>

<style scoped>
.page {
  display: flex;
  flex-direction: column;
  gap: var(--erp-space-md);
}

.head {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.head h2 {
  margin: 0;
  font-size: var(--erp-font-size-lg);
  color: var(--erp-text-primary);
}

.actions {
  display: flex;
  align-items: center;
  gap: var(--erp-space-sm);
}

.switch-label {
  font-size: var(--erp-font-size-sm);
  color: var(--erp-text-secondary);
}
</style>
