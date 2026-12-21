import type { EChartsOption } from 'echarts'
import type { StatData, TodoItem } from '@/types/dashboard'

/**
 * BI 仪表盘示例数据（任务 16：复用 Dashboard 组件的另一组 mock）。
 * 出口经 api/bi.ts 薄封装（账本裁决：基线规则「视图只依赖 api」优先于计划文件清单）。
 */

export const BI_STATS: StatData[] = [
  { title: '本月新增商机', value: 18, unit: '个', trend: 5 },
  { title: '报价转化率', value: '34.2%', trend: 2.4 },
  { title: '订单交付准时率', value: '96.1%', trend: 0.6 },
  { title: '平均回款天数', value: 52, unit: '天', trend: -4 },
]

/** 月度收入 vs 目标（柱 + 折线） */
export const BI_SALES_TREND: EChartsOption = {
  tooltip: { trigger: 'axis' },
  legend: { data: ['实际收入', '目标收入'], textStyle: { color: '#909399' } },
  grid: { left: 60, right: 24, top: 48, bottom: 32 },
  xAxis: { type: 'category', data: ['7月', '8月', '9月', '10月', '11月', '12月'] },
  yAxis: { type: 'value', name: '万元' },
  series: [
    {
      name: '实际收入',
      type: 'bar',
      barWidth: 22,
      itemStyle: { color: '#409eff', borderRadius: [4, 4, 0, 0] },
      data: [412, 468, 455, 521, 548, 603],
    },
    {
      name: '目标收入',
      type: 'line',
      smooth: true,
      itemStyle: { color: '#67c23a' },
      data: [430, 450, 470, 500, 530, 580],
    },
  ],
}

/** 商机阶段分布（与 CRM 看板同一套阶段口径） */
export const BI_STAGE_PIE: EChartsOption = {
  tooltip: { trigger: 'item' },
  legend: { bottom: 0, textStyle: { color: '#909399' } },
  series: [
    {
      name: '商机阶段',
      type: 'pie',
      radius: ['42%', '68%'],
      center: ['50%', '44%'],
      itemStyle: { borderRadius: 6, borderColor: 'transparent', borderWidth: 2 },
      label: { formatter: '{b}\n{c} 个' },
      data: [
        { value: 2, name: '初步接触' },
        { value: 3, name: '需求确认' },
        { value: 2, name: '方案报价' },
        { value: 2, name: '商务谈判' },
        { value: 1, name: '赢单' },
      ],
    },
  ],
}

export const BI_TODOS: TodoItem[] = [
  { id: 'bi-t1', title: '复核 12 月 BI 月报口径（收入确认切换新准则）', route: '/bi/dashboard', dueAt: '2026-12-22' },
  { id: 'bi-t2', title: '商机「智能装备导轨批量单」进入商务谈判，更新赢率', route: '/crm/opportunity', dueAt: '2026-12-20' },
  { id: 'bi-t3', title: '装配一线负载 112%，处理排产拆分建议', route: '/mfg/schedule', dueAt: '2026-12-21' },
  { id: 'bi-t4', title: 'PRJ-2026-013 成本已达预算 93%，发起超支预警评审', route: '/pm/project', dueAt: '2026-12-23' },
]
