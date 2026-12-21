<script setup lang="ts">
import { useRouter } from 'vue-router'

/** BI · 自助分析（P1 后续迭代占位页：范围说明 + 规划清单） */
const router = useRouter()

const PLANS = [
  '拖拽式维度 / 度量建模：从主数据与单据主题自由选择分析维度',
  '多维下钻与图表联动：收入-成本-毛利逐层下钻至单据明细',
  '保存视图与共享：个人分析视图保存、授权共享到角色',
  '定时订阅导出：分析结果按周期推送邮件 / 钉钉 / 企业微信',
]
</script>

<template>
  <div class="page">
    <el-empty description="自助分析（P1 后续迭代）">
      <template #image>
        <el-icon :size="72" color="var(--el-color-info)"><component :is="'DataAnalysis'" /></el-icon>
      </template>
      <el-button type="primary" @click="router.push('/workbench')">返回工作台</el-button>
    </el-empty>

    <section class="card">
      <h3>规划说明</h3>
      <ul class="plan-list">
        <li v-for="p in PLANS" :key="p">{{ p }}</li>
      </ul>
      <p class="hint">
        当前原型已交付：经营驾驶舱（工作台）、三大财务报表、账龄分析、BI 仪表盘示例；
        自助分析为 BI 报表中心的第二阶段能力。
      </p>
    </section>
  </div>
</template>

<style scoped>
.page {
  display: flex;
  flex-direction: column;
  gap: var(--erp-space-md);
  max-width: 760px;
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

.plan-list {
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
