<script setup lang="ts">
import { onMounted, reactive, ref } from 'vue'
import { ElMessage, ElMessageBox } from 'element-plus'
import { getApps, revealAppSecret, type PortalApp } from '@/api/portal'
import { useUserStore } from '@/stores/user'

/**
 * 开放平台 · 应用与密钥（TEN-201）：
 * secret 默认掩码 'sk_live_****'；「显示」必须经二次确认对话框，明文展示计入审计（演示口径）。
 */
const user = useUserStore()
const apps = ref<PortalApp[]>([])
const loading = ref(true)
const revealed = reactive<Record<string, string>>({})
const showing = reactive<Record<string, boolean>>({})

onMounted(async () => {
  try {
    apps.value = await getApps()
  } finally {
    loading.value = false
  }
})

async function onToggleReveal(a: PortalApp) {
  if (showing[a.id]) {
    showing[a.id] = false
    return
  }
  try {
    await ElMessageBox.confirm(
      '显示 Secret 属敏感操作，将计入审计日志（TEN-201）。Secret 可调用该应用的全部已授权接口，请勿泄露或提交到代码仓库。确认显示？',
      '敏感操作二次确认',
      { type: 'warning', confirmButtonText: '确认显示', cancelButtonText: '取消' },
    )
  } catch {
    return // 取消：保持掩码
  }
  try {
    revealed[a.id] = await revealAppSecret(a.id)
    showing[a.id] = true
    ElMessage.warning('Secret 已显示，本次操作已计入审计日志')
  } catch (e) {
    ElMessage.error((e as Error).message)
  }
}

async function onCopy(a: PortalApp) {
  const text = revealed[a.id]
  if (!text) return
  try {
    await navigator.clipboard.writeText(text)
    ElMessage.success('已复制到剪贴板')
  } catch {
    ElMessage.error('复制失败，请手动选择复制')
  }
}
</script>

<template>
  <div class="page">
    <el-alert type="info" :closable="false" show-icon>
      <template #title>
        应用 Secret 默认掩码展示，明文查看需二次确认并计入审计日志（TEN-201）；
        授权范围（scopes）限定应用可调用的接口边界。
      </template>
    </el-alert>

    <el-skeleton v-if="loading" :rows="6" animated />
    <div v-else class="grid">
      <article v-for="a in apps" :key="a.id" class="card">
        <header class="head">
          <strong class="name">{{ a.name }}</strong>
          <span class="created">创建于 {{ a.createdAt }}</span>
        </header>
        <code class="app-id">{{ a.appId }}</code>
        <p class="desc">{{ a.description }}</p>
        <div class="scopes">
          <el-tag v-for="s in a.scopes" :key="s" size="small" effect="plain">{{ s }}</el-tag>
        </div>
        <div class="secret-row">
          <code class="secret" :class="{ live: showing[a.id] }">
            {{ showing[a.id] ? revealed[a.id] : a.secret }}
          </code>
          <div class="secret-actions">
            <el-tooltip :content="user.isReadonly ? '只读角色' : ''" :disabled="!user.isReadonly">
              <el-button size="small" :disabled="user.isReadonly" @click="onToggleReveal(a)">
                {{ showing[a.id] ? '隐藏' : '显示' }}
              </el-button>
            </el-tooltip>
            <el-button v-if="showing[a.id]" size="small" type="primary" plain @click="onCopy(a)">
              复制
            </el-button>
          </div>
        </div>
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
  grid-template-columns: repeat(auto-fill, minmax(360px, 1fr));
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
}

.head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--erp-space-sm);
}

.name {
  font-size: var(--erp-font-size-lg);
  color: var(--erp-text-primary);
}

.created {
  font-size: var(--erp-font-size-sm);
  color: var(--erp-text-secondary);
}

.app-id {
  font-size: var(--erp-font-size-sm);
  color: var(--erp-text-secondary);
}

.desc {
  margin: 0;
  color: var(--erp-text-primary);
  line-height: 1.6;
}

.scopes {
  display: flex;
  flex-wrap: wrap;
  gap: var(--erp-space-xs);
}

.secret-row {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: var(--erp-space-sm);
  padding: var(--erp-space-sm);
  background: var(--el-fill-color-light);
  border-radius: var(--erp-radius-sm, 4px);
}

.secret {
  font-family: var(--erp-font-mono, monospace);
  font-size: var(--erp-font-size-sm);
  color: var(--erp-text-secondary);
  word-break: break-all;
}

.secret.live {
  color: var(--erp-color-danger);
  font-weight: 600;
}

.secret-actions {
  display: flex;
  flex-shrink: 0;
  gap: var(--erp-space-xs);
}
</style>
