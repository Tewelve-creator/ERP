import type { PageQuery, PageResult } from '@/types/common'
import type { DocStatus } from '@/types/document'
import type { PatternDoc, PatternRow } from '@/api/patterns'
import type { AiSuggestion } from '@/types/ai'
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
