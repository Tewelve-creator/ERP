<script setup lang="ts">
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import * as echarts from 'echarts'
import type { EChartsOption } from 'echarts'
import { useThemeStore } from '@/stores/theme'

/**
 * 仪表盘模式 · ECharts 封装：
 * option 为 null → el-empty「暂无数据」（审查重点 3）；
 * 监听窗口缩放自适应；主题切换时以 dark 主题重建（背景透明，继承卡片底色）。
 */
const props = defineProps<{
  option: EChartsOption | null
  height?: string
  title?: string
}>()

const theme = useThemeStore()
const el = ref<HTMLDivElement | null>(null)
let chart: echarts.ECharts | null = null

function render() {
  if (!el.value) return
  if (!props.option) {
    chart?.dispose()
    chart = null
    return
  }
  if (!chart || chart.isDisposed()) {
    chart = echarts.init(el.value, theme.mode === 'dark' ? 'dark' : undefined)
  }
  chart.setOption({ backgroundColor: 'transparent', ...props.option })
  chart.resize()
}

function reinit() {
  chart?.dispose()
  chart = null
  render()
}

function onResize() {
  chart?.resize()
}

onMounted(() => {
  render()
  window.addEventListener('resize', onResize)
})
// flush: post —— 等 v-show 翻转完成后再初始化，避免隐藏元素宽高为 0
watch(() => props.option, render, { deep: true, flush: 'post' })
watch(() => theme.mode, reinit)
onBeforeUnmount(() => {
  window.removeEventListener('resize', onResize)
  chart?.dispose()
  chart = null
})
</script>

<template>
  <section class="panel">
    <h3 v-if="title">{{ title }}</h3>
    <div v-show="option" ref="el" class="chart" :style="{ height: height ?? '320px' }"></div>
    <el-empty v-if="!option" description="暂无数据" :image-size="72" />
  </section>
</template>

<style scoped>
.panel {
  padding: var(--erp-space-md);
  background: var(--erp-bg-card);
  border: 1px solid var(--erp-border-color);
  border-radius: var(--erp-radius-md);
}

.panel h3 {
  margin: 0 0 var(--erp-space-sm);
  font-size: var(--erp-font-size-lg);
  color: var(--erp-text-primary);
}

.chart {
  width: 100%;
}
</style>
