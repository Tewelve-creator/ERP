import type { AiSuggestion } from '@/types/ai'

/**
 * 跨页共享的 AI 建议内存池（账本裁决：任务 10 建最小集，任务 13/14/16 扩展同一文件）。
 * 工作台 / 补货建议页 / 建议工作台读写同一数据源 → 跨页状态一致。
 * adopt/reject 直接改池内对象（会话内存态；刷新页面恢复种子）。
 */
export const SUGGESTION_POOL: AiSuggestion[] = [
  {
    id: 'ai-s001',
    agentId: 'inventory-alert',
    agentName: '库存异常预警',
    title: '冷轧钢板 SPCC-1.0 低于安全库存',
    conclusion:
      '建议补货采购 240 张：当前可用 80 张 < 安全库存 150 张，按日均消耗 30 张与 5 天交期测算，再订货点已击穿。',
    traces: [
      { basisType: 'data', description: '当前可用量 80 张，安全库存 150 张（库存四维量实时）' },
      { basisType: 'data', description: '近 30 天日均消耗 30 张；供应商平均交期 5 天' },
      { basisType: 'rule', description: '再订货点 = 日均消耗 × 采购交期 + 安全库存（SCM-303）' },
    ],
    fundRelated: false,
    status: 'pending',
    targetRoute: '/scm/po',
    createdAt: '2026-12-19 08:30:00',
  },
  {
    id: 'ai-s002',
    agentId: 'ar-reconcile',
    agentName: '应收对账',
    title: '银行流水 ¥86,400.00 疑似匹配 SO-2026-0007',
    conclusion:
      '12-18 农行流水与应收发票 AR-2026-0199 金额完全一致（差额 0.00），建议核销该笔应收；资金类操作，采纳后仅生成待审核销单。',
    traces: [
      { basisType: 'data', description: '银行流水 2026-12-18 农行 86,400.00；发票未清余额 86,400.00' },
      { basisType: 'model', description: '匹配置信度 99.2%（金额 + 付款方名称模糊匹配）' },
    ],
    fundRelated: true,
    status: 'pending',
    targetRoute: '/finance/ar-ap',
    createdAt: '2026-12-19 09:40:00',
  },
  {
    id: 'ai-s003',
    agentId: 'invoice-match',
    agentName: '发票三单匹配',
    title: 'PO-2026-0003 发票金额与收货不一致',
    conclusion:
      '差异 ¥1,250.00（发票 12,500.00 vs 收货 11,250.00），超出 ±0.5% 容差已拦截；建议驳回发票并要求供应商重开。',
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
    id: 'ai-s004',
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
    id: 'ai-s005',
    agentId: 'inventory-alert',
    agentName: '库存异常预警',
    title: '伺服电机 750W 接近再订货点',
    conclusion: '预计 3 天后击穿再订货点（当前 52 台 / 再订货点 45 台），建议提前生成请购 40 台。',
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
    id: 'ai-s006',
    agentId: 'invoice-match',
    agentName: '发票三单匹配',
    title: 'SO-2026-0012 发货 5 天未开票',
    conclusion: '发货单已签收 5 天，销售发票未开具；建议提醒开票岗处理（内控规则：签收后 3 天）。',
    traces: [{ basisType: 'rule', description: '签收后 3 天未开票触发提醒（内控规则）' }],
    fundRelated: false,
    status: 'adopted',
    targetRoute: '/finance/ar-ap',
    createdAt: '2026-12-18 11:00:00',
  },
]
