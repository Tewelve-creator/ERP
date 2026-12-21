import type { EChartsOption } from 'echarts'
import type { StatData, TodoItem } from '@/types/dashboard'

/** 工作台指标卡（FIN-504：收入、毛利、费用、现金流实时看板） */
export const WORKBENCH_STATS: StatData[] = [
  { title: '本月收入', value: '¥1,284,500', trend: 12.4, icon: 'Money' },
  { title: '毛利率', value: '28.6', unit: '%', trend: -1.2, icon: 'TrendCharts' },
  { title: '本月费用', value: '¥486,200', trend: 5.1, icon: 'Wallet' },
  { title: '经营现金流', value: '¥312,800', trend: 18.9, icon: 'Coin' },
]

export const WORKBENCH_REVENUE_TREND: EChartsOption = {
  tooltip: { trigger: 'axis' },
  legend: { bottom: 0 },
  xAxis: {
    type: 'category',
    data: ['1月', '2月', '3月', '4月', '5月', '6月', '7月', '8月', '9月', '10月', '11月', '12月'],
  },
  yAxis: { type: 'value', name: '万元' },
  series: [
    {
      name: '收入',
      type: 'line',
      smooth: true,
      areaStyle: { opacity: 0.15 },
      data: [86, 92, 88, 101, 97, 110, 105, 118, 112, 124, 119, 128.45],
    },
    {
      name: '费用',
      type: 'line',
      smooth: true,
      data: [41, 43, 40, 46, 44, 49, 47, 52, 50, 54, 52, 48.62],
    },
  ],
}

export const WORKBENCH_COST_PIE: EChartsOption = {
  tooltip: { trigger: 'item' },
  legend: { bottom: 0 },
  series: [
    {
      name: '费用构成',
      type: 'pie',
      radius: ['40%', '70%'],
      data: [
        { name: '原材料', value: 58 },
        { name: '人工', value: 18 },
        { name: '制造费用', value: 12 },
        { name: '物流', value: 7 },
        { name: '其他', value: 5 },
      ],
    },
  ],
}

export const WORKBENCH_TODOS: TodoItem[] = [
  { id: 'wt1', title: '3 张采购订单待审核（PO-2026-0011 等）', route: '/scm/po', dueAt: '今天 17:00 前' },
  { id: 'wt2', title: '应收账款 ¥86,400 到期（SO-2026-0007）', route: '/finance/ar-ap', dueAt: '12-20' },
  { id: 'wt3', title: 'PO-2026-0003 三单匹配差异待裁决', route: '/ai/suggestions', dueAt: '今天' },
  { id: 'wt4', title: '年终全盘盘点任务（原材料仓）', route: '/scm/stocktake', dueAt: '12-25' },
  { id: 'wt5', title: '2 张费用报销单待审批', route: '/pm/expense/new', dueAt: '12-21' },
]
