<script setup lang="ts">
import { useRouter } from 'vue-router'

/** 人力资源 · P2 二期占位页（HRM 编号待需求文档 8.5 章补齐） */
const router = useRouter()

const SCOPE = [
  '员工档案：入转调离全周期信息管理',
  '考勤：排班 / 打卡 / 假勤联动',
  '薪酬：算薪规则、个税与发放批次',
  '合同：劳动合同签署、到期预警与续签',
]
</script>

<template>
  <div class="page">
    <el-result icon="info" title="人力资源 · 二期规划（P2）" sub-title="本模块不在 v0.1 前端基线交付范围内">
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
        需求编号（HRM-xxx）待需求规格说明书 8.5 章补齐后，按基线规则接入：
        建 views 目录 → 建 mock/api → 加路由模块 → MENU_GROUPS（已有）→ 角色 menus 配置 → 从模式演示页复制起步。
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
