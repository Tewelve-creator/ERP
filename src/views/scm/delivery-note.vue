<script setup lang="ts">
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import DocStatusBar from '@/components/doc/DocStatusBar.vue'
import DocActions from '@/components/doc/DocActions.vue'
import DocTimeline from '@/components/doc/DocTimeline.vue'
import DetailTable from '@/components/doc/DetailTable.vue'
import { applyDeliveryAction, getDeliveryNote, type DeliveryNote } from '@/api/scm'
import type { DocActionKey } from '@/api/doc-flow'
import { useUserStore } from '@/stores/user'

/**
 * 供应链 · 发货单（单据页模式简版：发货行 + 签收信息）。
 * 入口 = 销售订单详情「关联发货单」链接；返回用 router.back()。
 */
const route = useRoute()
const router = useRouter()
const user = useUserStore()

const id = String(route.params.id)
const doc = ref<DeliveryNote | null>(null)
const loadError = ref('')

onMounted(async () => {
  try {
    doc.value = await getDeliveryNote(id)
  } catch (e) {
    loadError.value = (e as Error).message
  }
})

async function onAction(key: DocActionKey, comment?: string) {
  if (!doc.value) return
  try {
    doc.value = await applyDeliveryAction(id, key, comment)
    ElMessage.success(
      key === 'post' ? '发货已过账，库存四维量同步扣减（演示口径）' : '状态已流转',
    )
  } catch (e) {
    ElMessage.error((e as Error).message)
  }
}
</script>

<template>
  <div class="page">
    <el-page-header class="head" @back="router.back()">
      <template #content>
        <span class="title">{{ doc ? doc.no : '发货单' }}</span>
      </template>
    </el-page-header>

    <el-empty v-if="loadError" :description="loadError">
      <el-button type="primary" @click="router.push('/workbench')">返回工作台</el-button>
    </el-empty>

    <template v-else-if="doc">
      <DocStatusBar :status="doc.status" :reversed="doc.reversed" />

      <el-descriptions :column="4" border class="desc">
        <el-descriptions-item label="发货单号">{{ doc.no }}</el-descriptions-item>
        <el-descriptions-item label="关联销售订单">
          <el-link type="primary" :underline="false" @click="router.push(`/scm/so/${doc.soId}`)">
            {{ doc.soNo }} →
          </el-link>
        </el-descriptions-item>
        <el-descriptions-item label="客户" :span="2">{{ doc.customerName }}</el-descriptions-item>
      </el-descriptions>

      <section class="card">
        <h3>签收信息</h3>
        <el-descriptions :column="3" border>
          <el-descriptions-item label="收货人">{{ doc.receiver }}</el-descriptions-item>
          <el-descriptions-item label="联系电话">{{ doc.receiverPhone }}</el-descriptions-item>
          <el-descriptions-item label="收货地址">{{ doc.address }}</el-descriptions-item>
        </el-descriptions>
      </section>

      <div class="body">
        <section class="main">
          <DetailTable :lines="doc.lines" />
          <DocActions
            :status="doc.status"
            :reversed="doc.reversed"
            :readonly="user.isReadonly"
            @action="onAction"
          />
        </section>
        <aside class="side">
          <DocTimeline :entries="doc.timeline" />
        </aside>
      </div>
    </template>
    <el-skeleton v-else :rows="8" animated />
  </div>
</template>

<style scoped>
.page {
  display: flex;
  flex-direction: column;
  gap: var(--erp-space-md);
}

.head,
.desc {
  background: var(--erp-bg-card);
  border-radius: var(--erp-radius-md);
}

.head {
  padding: var(--erp-space-sm) var(--erp-space-md);
  border: 1px solid var(--erp-border-color);
}

.title {
  font-size: var(--erp-font-size-lg);
}

.card {
  padding: var(--erp-space-md);
  background: var(--erp-bg-card);
  border: 1px solid var(--erp-border-color);
  border-radius: var(--erp-radius-md);
}

.card h3 {
  margin: 0 0 var(--erp-space-sm);
  font-size: var(--erp-font-size-md);
  color: var(--erp-text-primary);
}

.body {
  display: grid;
  grid-template-columns: 2fr 1fr;
  gap: var(--erp-space-md);
  align-items: start;
}

.main {
  display: flex;
  flex-direction: column;
  gap: var(--erp-space-md);
  padding: var(--erp-space-md);
  background: var(--erp-bg-card);
  border: 1px solid var(--erp-border-color);
  border-radius: var(--erp-radius-md);
}

.side {
  padding: var(--erp-space-md);
  background: var(--erp-bg-card);
  border: 1px solid var(--erp-border-color);
  border-radius: var(--erp-radius-md);
}

@media (max-width: 960px) {
  .body {
    grid-template-columns: 1fr;
  }
}
</style>
