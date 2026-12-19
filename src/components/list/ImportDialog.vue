<script setup lang="ts">
import { ref, watch } from 'vue'
import { ElMessage } from 'element-plus'
import type { UploadFile } from 'element-plus'

/**
 * 列表页模式 · 模板导入弹窗（UX-002）：
 * 三步演示——下载模板（假）→ 选择文件（假上传）→ 结果：逐行错误（行号+字段+原因）+ 成功计数。
 * mock 固定返回 2 成功 3 失败。
 */
const visible = defineModel<boolean>('visible', { required: true })

defineProps<{ title?: string }>()

const step = ref(0)
const fileName = ref('')

interface ImportErrorRow {
  row: number
  field: string
  reason: string
}
// 演示固定结果（计划任务 6 钉死：2 成功 3 失败）
const SUCCESS_COUNT = 2
const ERROR_ROWS: ImportErrorRow[] = [
  { row: 3, field: '物料编码', reason: '已存在' },
  { row: 7, field: '计量单位', reason: '不在字典中' },
  { row: 12, field: '安全库存', reason: '必须为数字' },
]

function onPickFile(file: UploadFile) {
  fileName.value = file.name
}

function onDownloadTemplate() {
  ElMessage.info('原型演示：模板下载为示意')
}

watch(visible, (v) => {
  if (!v) {
    step.value = 0
    fileName.value = ''
  }
})
</script>

<template>
  <el-dialog
    v-model="visible"
    :title="title ?? '模板导入'"
    width="560px"
    :close-on-click-modal="false"
  >
    <el-steps :active="step" align-center finish-status="success" class="steps">
      <el-step title="下载模板" />
      <el-step title="选择文件" />
      <el-step title="导入结果" />
    </el-steps>

    <div v-if="step === 0" class="pane">
      <p>第一步：下载 Excel/CSV 模板，按列填写后上传。导入错误将逐行提示。</p>
      <el-link type="primary" :underline="false" @click="onDownloadTemplate">
        下载模板.xlsx
      </el-link>
      <div class="pane-actions">
        <el-button type="primary" @click="step = 1">下一步</el-button>
      </div>
    </div>

    <div v-else-if="step === 1" class="pane">
      <el-upload
        drag
        :auto-upload="false"
        :limit="1"
        accept=".xlsx,.csv"
        :on-change="onPickFile"
      >
        <el-icon class="upload-icon"><component :is="'UploadFilled'" /></el-icon>
        <div>拖拽文件到此处，或 <em>点击选择</em></div>
      </el-upload>
      <div class="pane-actions">
        <el-button @click="step = 0">上一步</el-button>
        <el-button type="primary" :disabled="!fileName" @click="step = 2">开始导入</el-button>
      </div>
    </div>

    <div v-else class="pane">
      <el-alert
        type="warning"
        :closable="false"
        show-icon
        :title="`导入完成：成功 ${SUCCESS_COUNT} 行，失败 ${ERROR_ROWS.length} 行（错误逐行定位）`"
      />
      <el-table :data="ERROR_ROWS" size="small" class="error-table">
        <el-table-column prop="row" label="行号" width="70">
          <template #default="{ row }">第 {{ row.row }} 行</template>
        </el-table-column>
        <el-table-column prop="field" label="字段" width="120" />
        <el-table-column prop="reason" label="原因" />
      </el-table>
      <div class="pane-actions">
        <el-button type="primary" @click="visible = false">知道了</el-button>
      </div>
    </div>
  </el-dialog>
</template>

<style scoped>
.steps {
  margin-bottom: var(--erp-space-lg);
}

.pane {
  display: flex;
  flex-direction: column;
  gap: var(--erp-space-md);
}

.pane p {
  margin: 0;
  color: var(--erp-text-secondary);
}

.pane-actions {
  display: flex;
  justify-content: flex-end;
  gap: var(--erp-space-sm);
}

.upload-icon {
  font-size: var(--erp-font-size-title);
  color: var(--erp-text-secondary);
}

.error-table {
  margin-top: var(--erp-space-sm);
}
</style>
