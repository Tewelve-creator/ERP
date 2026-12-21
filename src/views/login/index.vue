<script setup lang="ts">
import { ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { ROLES } from '@/mock/users'
import { useUserStore } from '@/stores/user'
import { useTabsStore } from '@/stores/tabs'
import { APP_TITLE, TENANT_DEMO_NAME } from '@/config'

const route = useRoute()
const router = useRouter()
const user = useUserStore()
const tabs = useTabsStore()

const selected = ref<string | null>(null)

function enter() {
  if (!selected.value) return
  user.login(selected.value)
  tabs.resetTabs()
  const redirect = typeof route.query.redirect === 'string' ? route.query.redirect : '/workbench'
  router.push(redirect)
  ElMessage.success(`已以【${user.role?.name}】身份登录`)
}
</script>

<template>
  <main class="login-page">
    <section class="login-card">
      <h1>{{ APP_TITLE }}</h1>
      <p class="subtitle">平台型 SaaS ERP · 前端原型 v0.1</p>
      <p class="tenant">演示租户：{{ TENANT_DEMO_NAME }}</p>

      <div class="role-grid" role="radiogroup" aria-label="选择登录角色">
        <button
          v-for="r in ROLES"
          :key="r.id"
          type="button"
          role="radio"
          :aria-checked="selected === r.id"
          class="role-card"
          :class="{ active: selected === r.id }"
          @click="selected = r.id"
        >
          <strong>
            {{ r.name }}
            <el-tag v-if="r.readonly" size="small" type="info">只读</el-tag>
          </strong>
          <span>{{ r.description }}</span>
        </button>
      </div>

      <el-button type="primary" size="large" :disabled="!selected" @click="enter">
        进入系统
      </el-button>
    </section>
  </main>
</template>

<style scoped>
.login-page {
  display: grid;
  place-items: center;
  min-height: 100vh;
  padding: var(--erp-space-lg);
  background: var(--erp-bg-page);
}

.login-card {
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: var(--erp-space-md);
  width: min(720px, 100%);
  padding: var(--erp-space-xl);
  background: var(--erp-bg-card);
  border: 1px solid var(--erp-border-color);
  border-radius: var(--erp-radius-md);
  box-shadow: var(--erp-shadow-card);
}

h1 {
  margin: 0;
  font-size: var(--erp-font-size-title);
  color: var(--erp-color-primary);
}

.subtitle {
  margin: 0;
  color: var(--erp-text-primary);
}

.tenant {
  margin: 0;
  font-size: var(--erp-font-size-sm);
  color: var(--erp-text-secondary);
}

.role-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: var(--erp-space-sm);
  width: 100%;
}

.role-card {
  display: flex;
  flex-direction: column;
  gap: var(--erp-space-xs);
  padding: var(--erp-space-sm) var(--erp-space-md);
  text-align: left;
  font: inherit;
  color: var(--erp-text-primary);
  background: var(--erp-bg-card);
  border: 1px solid var(--erp-border-color);
  border-radius: var(--erp-radius-sm);
  cursor: pointer;
}

.role-card.active {
  border-color: var(--erp-color-primary);
  box-shadow: var(--erp-shadow-card);
}

.role-card span {
  font-size: var(--erp-font-size-sm);
  color: var(--erp-text-secondary);
}
</style>
