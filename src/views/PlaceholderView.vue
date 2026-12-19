<script setup lang="ts">
// 通用占位页：任务 10~17 逐个把路由 component 换成真实页面后，本组件仅作兜底
import { useRoute } from 'vue-router'

const route = useRoute()
</script>

<template>
  <div class="placeholder">
    <el-empty :description="`${route.meta.title ?? '页面'} · 建设中`" />
  </div>
</template>

<style scoped>
.placeholder {
  display: grid;
  place-items: center;
  padding: var(--erp-space-xl);
}
</style>
