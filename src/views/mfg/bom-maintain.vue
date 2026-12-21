<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import { activateBomVersion, getBoms, type Bom } from '@/api/mfg'
import { useUserStore } from '@/stores/user'

/**
 * 生产 · BOM 维护（DEV-MFG-01：同一产品多版本并存，active 唯一）：
 * 产品选择 → 版本列表（设为生效 → 旧版本自动失效）→ 选中版本行明细。
 */
const user = useUserStore()
const boms = ref<Bom[]>([])
const loading = ref(true)
const currentProduct = ref('')
const selectedId = ref('')

const products = computed(() => {
  const seen = new Map<string, string>()
  for (const b of boms.value) seen.set(b.productCode, b.productName)
  return [...seen.entries()].map(([code, name]) => ({ code, name }))
})

const versions = computed(() => boms.value.filter((b) => b.productCode === currentProduct.value))
const selected = computed(() => versions.value.find((b) => b.id === selectedId.value) ?? null)

function pickDefault(list: Bom[]) {
  const active = list.find((b) => b.active)
  selectedId.value = (active ?? list[0])?.id ?? ''
}

watch(currentProduct, () => pickDefault(versions.value))

onMounted(async () => {
  try {
    boms.value = await getBoms()
    currentProduct.value = products.value[0]?.code ?? ''
    pickDefault(versions.value)
  } finally {
    loading.value = false
  }
})

async function onActivate(b: Bom) {
  try {
    boms.value = await activateBomVersion(b.id)
    selectedId.value = b.id
    ElMessage.success(`${b.productName} ${b.version} 已设为生效版本，同产品旧版本自动失效（DEV-MFG-01）`)
  } catch (e) {
    ElMessage.error((e as Error).message)
  }
}
</script>

<template>
  <div class="page">
    <el-alert type="info" :closable="false" show-icon>
      <template #title>
        BOM 多版本管理（DEV-MFG-01）：同一产品可并存多个版本，任意时刻<strong>有且仅有一个生效版本</strong>；
        「设为生效」后同产品旧版本自动失效。
      </template>
    </el-alert>

    <section class="card picker">
      <label for="bom-product">产品选择</label>
      <el-select
        id="bom-product"
        v-model="currentProduct"
        class="product-select"
        :loading="loading"
        aria-label="选择产品"
      >
        <el-option
          v-for="p in products"
          :key="p.code"
          :label="`${p.name}（${p.code}）`"
          :value="p.code"
        />
      </el-select>
    </section>

    <el-skeleton v-if="loading" :rows="6" animated />
    <div v-else class="body">
      <section class="card">
        <h3>版本列表</h3>
        <el-table :data="versions" size="small" highlight-current-row>
          <el-table-column prop="version" label="版本" width="90" />
          <el-table-column label="行数" width="80" align="right">
            <template #default="{ row }">{{ (row as Bom).lines.length }}</template>
          </el-table-column>
          <el-table-column label="状态" width="100">
            <template #default="{ row }">
              <el-tag :type="(row as Bom).active ? 'success' : 'info'" size="small" effect="plain">
                {{ (row as Bom).active ? '生效' : '未生效' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" min-width="110">
            <template #default="{ row }">
              <el-tooltip :content="user.isReadonly ? '只读角色' : ''" :disabled="!user.isReadonly">
                <el-button
                  link
                  type="primary"
                  :disabled="(row as Bom).active || user.isReadonly"
                  @click="onActivate(row as Bom)"
                >
                  设为生效
                </el-button>
              </el-tooltip>
            </template>
          </el-table-column>
        </el-table>
      </section>

      <section class="card">
        <h3>
          BOM 行明细
          <el-tag v-if="selected" size="small" effect="plain" class="ver-tag">
            {{ selected.version }}{{ selected.active ? ' · 生效' : '' }}
          </el-tag>
        </h3>
        <el-table v-if="selected" :data="selected.lines" size="small">
          <el-table-column prop="materialCode" label="物料编码" width="150" />
          <el-table-column prop="materialName" label="物料名称" min-width="160" />
          <el-table-column prop="qtyPer" label="单台用量" width="100" align="right" />
          <el-table-column prop="unit" label="单位" width="80" />
          <template #empty>
            <el-empty description="暂无 BOM 行" :image-size="60" />
          </template>
        </el-table>
        <el-empty v-else description="选择左侧版本查看明细" :image-size="60" />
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

.card {
  padding: var(--erp-space-md);
  background: var(--erp-bg-card);
  border: 1px solid var(--erp-border-color);
  border-radius: var(--erp-radius-md);
}

.card h3 {
  display: flex;
  align-items: center;
  gap: var(--erp-space-sm);
  margin: 0 0 var(--erp-space-md);
  font-size: var(--erp-font-size-base);
  color: var(--erp-text-primary);
}

.picker {
  display: flex;
  align-items: center;
  gap: var(--erp-space-md);
}

.picker label {
  color: var(--erp-text-secondary);
  white-space: nowrap;
}

.product-select {
  width: 360px;
}

.body {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: var(--erp-space-md);
  align-items: start;
}

@media (max-width: 960px) {
  .body {
    grid-template-columns: 1fr;
  }
}
</style>
