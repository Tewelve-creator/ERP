<script setup lang="ts">
import { useRouter } from 'vue-router'

/** 低代码 · P2 二期占位页（TEN-204） */
const router = useRouter()

const SCOPE = [
  '表单设计器：拖拽字段生成业务表单（TEN-204）',
  '审批流设计器：可视化配置审批节点与条件分支',
  '字段自定义：业务对象扩展字段与校验规则',
]
</script>

<template>
  <div class="page">
    <el-result icon="info" title="低代码 · 二期规划（P2）" sub-title="本模块不在 v0.1 前端基线交付范围内（TEN-204）">
      <template #extra>
        <el-button type="primary" @click="router.push('/workbench')">返回工作台</el-button>
      </template>
    </el-result>

    <section class="card">
      <h3>范围说明</h3>
      <ul class="scope-list">
        <li v-for="s in SCOPE" :key="s">{{ s }}</li>
      </ul>
      <p class="hint">
        二期启动时按基线规则接入：建 views 目录 → 建 mock/api → 加路由模块 →
        MENU_GROUPS（已有）→ 角色 menus 配置 → 从模式演示页复制起步。
      </p>
    </section>
  </div>
</template>

<style scoped>
.page {
  display: flex;
  flex-direction: column;
  gap: var(--erp-space-md);
  max-width: 720px;
  margin: 0 auto;
  width: 100%;
}

.card {
  padding: var(--erp-space-md);
  background: var(--erp-bg-card);
  border: 1px solid var(--erp-border-color);
  border-radius: var(--erp-radius-md);
}

.card h3 {
  margin: 0 0 var(--erp-space-sm);
  font-size: var(--erp-font-size-base);
  color: var(--erp-text-primary);
}

.scope-list {
  margin: 0;
  padding-left: var(--erp-space-lg, 24px);
  color: var(--erp-text-primary);
  line-height: 2;
}

.hint {
  margin: var(--erp-space-sm) 0 0;
  font-size: var(--erp-font-size-sm);
  color: var(--erp-text-secondary);
  line-height: 1.6;
}
</style>
