import type { ColumnDef, PageQuery, PageResult } from '@/types/common'
import type { DocStatus } from '@/types/document'
import type { PatternDashboard, PatternDoc, PatternReport, PatternRow } from '@/api/patterns'
import type { AiSuggestion } from '@/types/ai'
import type { OrgNodeData } from '@/types/org'
import { paginate } from '@/api/request'

const NAMES = [
  '冷轧钢板 SPCC-1.0',
  '不锈钢管 304-Φ25',
  '伺服电机 750W',
  '行星减速机 PLF60',
  '深沟球轴承 6204',
  '铝合金型材 6063',
  'PLC 模块 CPU226',
  '液压泵站 YB-25',
]

const STATUSES: DocStatus[] = ['draft', 'pending', 'approved', 'posted', 'closed']

/** 34 行演示数据（模块级内存态，会话内稳定） */
export const PATTERN_ROWS: PatternRow[] = Array.from({ length: 34 }, (_, i) => ({
  id: `pr-${String(i + 1).padStart(4, '0')}`,
  code: `DEMO-${String(i + 1).padStart(4, '0')}`,
  name: `${NAMES[i % NAMES.length]}（批次 ${Math.floor(i / NAMES.length) + 1}）`,
  status: STATUSES[i % STATUSES.length],
  amount: Math.round((1200 + i * 350.5) * 100) / 100,
  createdAt: `2026-12-${String((i % 28) + 1).padStart(2, '0')}`,
}))

/**
 * 列表查询：keyword（编码/名称）+ status 筛选，
 * sortProp/sortOrder（'ascending'|'descending'|null，来自 DataTable sort-change）排序，分页切片。
 */
export function queryPatternRows(q: PageQuery): PageResult<PatternRow> {
  let rows = [...PATTERN_ROWS]

  const kw = typeof q.keyword === 'string' ? q.keyword.trim().toLowerCase() : ''
  if (kw) {
    rows = rows.filter(
      (r) => r.code.toLowerCase().includes(kw) || r.name.toLowerCase().includes(kw),
    )
  }
  if (typeof q.status === 'string' && q.status) {
    rows = rows.filter((r) => r.status === q.status)
  }

  const sortProp = typeof q.sortProp === 'string' ? q.sortProp : ''
  const sortOrder = q.sortOrder as 'ascending' | 'descending' | null | undefined
  if (sortProp && sortOrder) {
    const dir = sortOrder === 'ascending' ? 1 : -1
    rows.sort((a, b) => {
      const av = a[sortProp as keyof PatternRow]
      const bv = b[sortProp as keyof PatternRow]
      if (typeof av === 'number' && typeof bv === 'number') return (av - bv) * dir
      return String(av).localeCompare(String(bv)) * dir
    })
  }

  return paginate(rows, q.page, q.size)
}

/** 单据页模式演示单据（草稿态，4 行明细；每次读取返回深拷贝，演示互不污染） */
export const PATTERN_DOC: PatternDoc = {
  id: 'pd-0001',
  no: 'DEMO-DOC-0001',
  title: '演示单据 · 钢材采购入库',
  date: '2026-12-15',
  status: 'draft',
  reversed: false,
  lines: [
    { id: 'l1', code: 'MAT-GG-0001', name: '冷轧钢板 SPCC-1.0', qty: 120, unit: '张', price: 185.5, amount: 22260 },
    { id: 'l2', code: 'MAT-GG-0002', name: '不锈钢管 304-Φ25', qty: 60, unit: '根', price: 96, amount: 5760 },
    { id: 'l3', code: 'MAT-DZ-0003', name: '伺服电机 750W', qty: 8, unit: '台', price: 1250, amount: 10000 },
    { id: 'l4', code: 'MAT-LX-0004', name: '铝合金型材 6063', qty: 200, unit: '米', price: 32.8, amount: 6560 },
  ],
  timeline: [
    { action: 'draft', operator: '张采购', time: '2026-12-15 09:30:00', comment: '创建单据' },
  ],
}

export function getPatternDocById(id: string): PatternDoc | undefined {
  return PATTERN_DOC.id === id ? structuredClone(PATTERN_DOC) : undefined
}

/**
 * AI 建议卡演示数据（计划任务 8 钉死：≥6 条、≥2 条资金类、覆盖 3 个智能体；
 * 含已采纳/已拒绝各 1 条用于展示结果标记态）。
 */
export const PATTERN_SUGGESTIONS: AiSuggestion[] = [
  {
    id: 'ai-p001',
    agentId: 'inventory-alert',
    agentName: '库存异常预警',
    title: '冷轧钢板 SPCC-1.0 低于安全库存',
    conclusion:
      '建议补货采购 240 张：当前可用 80 张 < 安全库存 150 张，按日均消耗与采购交期测算的再订货点已击穿。',
    traces: [
      { basisType: 'data', description: '当前可用量 80 张，安全库存 150 张（库存实时四维量）' },
      { basisType: 'data', description: '近 30 天日均消耗 30 张；供应商平均交期 5 天' },
      { basisType: 'rule', description: '再订货点 = 日均消耗 × 采购交期 + 安全库存 = 300 张' },
    ],
    fundRelated: false,
    status: 'pending',
    targetRoute: '/scm/po',
    createdAt: '2026-12-19 08:30:00',
  },
  {
    id: 'ai-p002',
    agentId: 'invoice-match',
    agentName: '发票三单匹配',
    title: 'PO-2026-0003 发票金额与收货不一致',
    conclusion:
      '差异 ¥1,250.00（发票 12,500.00 vs 收货 11,250.00），超出容差，已拦截；建议驳回发票并要求供应商重开。',
    traces: [
      { basisType: 'data', description: '采购订单 12,500.00 / 收货单 11,250.00 / 发票 12,500.00' },
      { basisType: 'rule', description: '三单匹配容差 ±0.5%，超差自动拦截（SCM-105）' },
    ],
    fundRelated: false,
    status: 'pending',
    targetRoute: '/scm/po/po-0003',
    createdAt: '2026-12-19 09:05:00',
  },
  {
    id: 'ai-p003',
    agentId: 'ar-reconcile',
    agentName: '应收对账',
    title: '银行流水 ¥86,400.00 疑似匹配 SO-2026-0007',
    conclusion:
      '12-18 农行流水与应收发票金额完全一致（差额 0.00），建议核销该笔应收；资金类操作，需人工确认后生成待审核销单。',
    traces: [
      { basisType: 'data', description: '银行流水 2026-12-18 农行 86,400.00；发票 AR-2026-0199 未清 86,400.00' },
      { basisType: 'model', description: '匹配置信度 99.2%（金额 + 付款方名称模糊匹配）' },
    ],
    fundRelated: true,
    status: 'pending',
    targetRoute: '/finance/ar-ap',
    createdAt: '2026-12-19 09:40:00',
  },
  {
    id: 'ai-p004',
    agentId: 'ar-reconcile',
    agentName: '应收对账',
    title: '12 月对账单存在 2 笔未达账项',
    conclusion:
      '客户已付、我方未入账 2 笔合计 ¥12,300.00；建议逐笔人工核实后登记收款（仅建议，不自动执行）。',
    traces: [
      { basisType: 'data', description: '对账单差异清单：12-05 ¥8,000.00、12-11 ¥4,300.00' },
      { basisType: 'rule', description: '未达账项超 7 天自动生成对账差异工单（FIN-106）' },
    ],
    fundRelated: true,
    status: 'pending',
    targetRoute: '/finance/ar-ap',
    createdAt: '2026-12-19 10:12:00',
  },
  {
    id: 'ai-p005',
    agentId: 'inventory-alert',
    agentName: '库存异常预警',
    title: '伺服电机 750W 接近再订货点',
    conclusion: '预计 3 天后击穿再订货点，建议提前生成请购建议 40 台。',
    traces: [
      { basisType: 'data', description: '当前可用 52 台，再订货点 45 台，日均消耗 3 台' },
      { basisType: 'model', description: '消耗趋势预测（近 60 天生产领料线性回归）' },
    ],
    fundRelated: false,
    status: 'pending',
    targetRoute: '/scm/po',
    createdAt: '2026-12-19 10:30:00',
  },
  {
    id: 'ai-p006',
    agentId: 'invoice-match',
    agentName: '发票三单匹配',
    title: 'SO-2026-0012 发货 5 天未开票',
    conclusion: '发货单已签收 5 天，销售发票未开具；建议提醒开票岗处理。',
    traces: [{ basisType: 'rule', description: '签收后 3 天未开票触发提醒（内控规则）' }],
    fundRelated: false,
    status: 'pending',
    targetRoute: '/finance/ar-ap',
    createdAt: '2026-12-19 11:00:00',
  },
  {
    id: 'ai-p007',
    agentId: 'inventory-alert',
    agentName: '库存异常预警',
    title: '深沟球轴承 6204 补货建议（已处理示例）',
    conclusion: '建议补货 500 套；已被采纳并生成请购草稿。',
    traces: [{ basisType: 'data', description: '可用 120 套 < 安全库存 300 套' }],
    fundRelated: false,
    status: 'adopted',
    targetRoute: '/scm/po',
    createdAt: '2026-12-18 15:20:00',
  },
  {
    id: 'ai-p008',
    agentId: 'invoice-match',
    agentName: '发票三单匹配',
    title: 'PO-2026-0009 数量差异（已拒绝示例）',
    conclusion: '发票数量与收货差 2 件；经人工核实为供应商赠件，无需处理。',
    traces: [{ basisType: 'data', description: '收货 100 件 / 发票 102 件' }],
    fundRelated: false,
    status: 'rejected',
    rejectReason: '已人工处理',
    targetRoute: '/scm/po',
    createdAt: '2026-12-18 16:45:00',
  },
]

/** 仪表盘演示数据（任务 9） */
export const PATTERN_DASHBOARD: PatternDashboard = {
  stats: [
    { title: '本月收入', value: '¥1,284,500', trend: 12.4, icon: 'Money' },
    { title: '毛利率', value: '28.6', unit: '%', trend: -1.2, icon: 'TrendCharts' },
    { title: '本月费用', value: '¥486,200', trend: 5.1, icon: 'Wallet' },
    { title: '经营现金流', value: '¥312,800', trend: 18.9, icon: 'Coin' },
  ],
  revenueTrend: {
    tooltip: { trigger: 'axis' },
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
    ],
  },
  costPie: {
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
  },
  todos: [
    { id: 't1', title: '3 张采购订单待审核（PO-2026-0011 等）', route: '/scm/po', dueAt: '今天 17:00 前' },
    { id: 't2', title: '应收账款 ¥86,400 到期（SO-2026-0007）', route: '/finance/ar-ap', dueAt: '12-20' },
    { id: 't3', title: 'PO-2026-0003 三单匹配差异待裁决', route: '/ai/suggestions', dueAt: '今天' },
    { id: 't4', title: '年终全盘盘点任务（原材料仓）', route: '/scm/stocktake', dueAt: '12-25' },
    { id: 't5', title: '2 张费用报销单待审批', route: '/pm/expense/new', dueAt: '12-21' },
  ],
}

const REPORT_COLUMNS: ColumnDef[] = [
  { prop: 'month', label: '月份', width: 110 },
  { prop: 'revenue', label: '收入（元）' },
  { prop: 'cost', label: '成本（元）' },
  { prop: 'gross', label: '毛利（元）' },
  { prop: 'margin', label: '毛利率 %', width: 110 },
]

const BASE_MONTHS = [
  { month: '1月', revenue: 860000, cost: 618000 },
  { month: '2月', revenue: 920000, cost: 653000 },
  { month: '3月', revenue: 880000, cost: 640000 },
  { month: '4月', revenue: 1010000, cost: 717000 },
  { month: '5月', revenue: 970000, cost: 698000 },
  { month: '6月', revenue: 1100000, cost: 781000 },
  { month: '7月', revenue: 1050000, cost: 756000 },
  { month: '8月', revenue: 1180000, cost: 838000 },
  { month: '9月', revenue: 1120000, cost: 806000 },
  { month: '10月', revenue: 1240000, cost: 880000 },
  { month: '11月', revenue: 1190000, cost: 857000 },
  { month: '12月', revenue: 1284500, cost: 916700 },
]

const PERIOD_SCALE: Record<string, number> = {
  '2026-12': 1,
  '2026-11': 0.92,
  '2026-Q4': 3.05,
  '2026-FY': 11.6,
}
const ORG_SCALE: Record<string, number> = { group: 1, suzhou: 0.55, shanghai: 0.45 }

/** 报表演示：期间 × 组织缩放基础数据（确定性，重复查询结果一致） */
export function buildPatternReport(period: string, orgId: string): PatternReport {
  const scale = (PERIOD_SCALE[period] ?? 1) * (ORG_SCALE[orgId] ?? 1)
  const rows = BASE_MONTHS.map((m) => {
    const revenue = Math.round(m.revenue * scale)
    const cost = Math.round(m.cost * scale)
    const gross = revenue - cost
    return {
      month: m.month,
      revenue,
      cost,
      gross,
      margin: ((gross / revenue) * 100).toFixed(1),
    }
  })
  const sumRevenue = rows.reduce((s, r) => s + r.revenue, 0)
  const sumCost = rows.reduce((s, r) => s + r.cost, 0)
  const sumGross = sumRevenue - sumCost
  return {
    columns: REPORT_COLUMNS,
    rows,
    summaryRow: {
      month: '合计',
      revenue: sumRevenue,
      cost: sumCost,
      gross: sumGross,
      margin: ((sumGross / sumRevenue) * 100).toFixed(1),
    },
  }
}

/** 表单演示初始模型（任务 9） */
export const PATTERN_FORM_MODEL: Record<string, unknown> = {
  code: 'MAT-GG-0009',
  name: '',
  spec: '',
  category: '',
  unit: '张',
  safetyStock: 100,
  effectiveDate: '',
  status: 'enabled',
  remark: '',
}

/** 组织树演示（TEN-101 四级：集团→公司→事业部→部门） */
export const PATTERN_ORG_TREE: OrgNodeData[] = [
  {
    id: 'org-root',
    name: '华东制造集团',
    type: '集团',
    children: [
      {
        id: 'org-suzhou',
        name: '苏州工厂',
        type: '公司',
        children: [
          { id: 'org-sz-assembly', name: '装配车间', type: '部门' },
          { id: 'org-sz-machining', name: '机加工车间', type: '部门' },
        ],
      },
      {
        id: 'org-shanghai',
        name: '上海销售公司',
        type: '公司',
        children: [
          { id: 'org-sh-east', name: '华东大区', type: '事业部' },
          { id: 'org-sh-north', name: '华北大区', type: '事业部' },
        ],
      },
      {
        id: 'org-hq',
        name: '集团总部',
        type: '公司',
        children: [
          { id: 'org-hq-fin', name: '财务部', type: '部门' },
          { id: 'org-hq-purchase', name: '采购部', type: '部门' },
          { id: 'org-hq-hr', name: '人力资源部', type: '部门' },
        ],
      },
    ],
  },
]

/** 权限域（PermMatrix 行；与 menuKey 对齐，由 role.menus 推导 ✓/—） */
export const PATTERN_PERMS: { key: string; name: string }[] = [
  { key: 'finance', name: '财务域' },
  { key: 'scm', name: '供应链域' },
  { key: 'mfg', name: '生产域' },
  { key: 'crm', name: '客户域' },
  { key: 'mdm', name: '主数据' },
  { key: 'ai', name: 'AI 智能体' },
  { key: 'system', name: '系统设置' },
  { key: 'portal', name: '开放平台' },
]
