<script setup lang="ts">
// 任务 1 占位版：任务 2 临时渲染角色列表验证 store 接线，任务 4 改为 <router-view/>
import { APP_TITLE } from '@/config'
</script>

<template>
  <main>
    <h1>{{ APP_TITLE }}</h1>
    <p>平台型 SaaS ERP · 前端原型 v0.1 —— 工程已就绪</p>
    <el-button type="primary">Element Plus 生效验证</el-button>
  </main>
</template>

<style scoped>
main {
  padding: var(--erp-space-xl);
}

h1 {
  font-size: var(--erp-font-size-title);
  color: var(--erp-text-primary);
}

p {
  color: var(--erp-text-secondary);
}
</style>
