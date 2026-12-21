import type { Bom, BomLine, WorkOrder } from '@/api/mfg'
import type { AiSuggestion } from '@/types/ai'
import { MDM_MATERIALS } from './mdm'
import { buildDocTimeline } from './timeline'

const MFG_OPS = {
  draft: '生产计划员·马涛',
  pending: '生产计划员·马涛',
  approved: '生产经理·沈建国',
  posted: '系统自动过账',
  closed: '生产经理·沈建国',
}

function bl(mi: number, qtyPer: number): BomLine {
  const m = MDM_MATERIALS[mi]
  return { materialCode: m.code, materialName: m.name, qtyPer, unit: m.unit }
}

/**
 * BOM 多版本（DEV-MFG-01：同一产品多版本并存，active 唯一）：
 * 行星减速机 PLF60（MAT-DZ-0004）3 版本，V1.1 生效；液压泵站 YB-25（MAT-JG-0008）2 版本，V1.0 生效。
 */
export const MFG_BOMS: Bom[] = [
  {
    id: 'bom-001',
    productCode: MDM_MATERIALS[3].code,
    productName: MDM_MATERIALS[3].name,
    version: 'V1.0',
    active: false,
    lines: [bl(2, 1), bl(4, 2), bl(10, 1)],
  },
  {
    id: 'bom-002',
    productCode: MDM_MATERIALS[3].code,
    productName: MDM_MATERIALS[3].name,
    version: 'V1.1',
    active: true,
    lines: [bl(2, 1), bl(4, 2), bl(10, 2), bl(11, 1)],
  },
  {
    id: 'bom-003',
    productCode: MDM_MATERIALS[3].code,
    productName: MDM_MATERIALS[3].name,
    version: 'V2.0',
    active: false,
    lines: [bl(2, 1), bl(4, 4), bl(8, 2), bl(10, 2)],
  },
  {
    id: 'bom-004',
    productCode: MDM_MATERIALS[7].code,
    productName: MDM_MATERIALS[7].name,
    version: 'V1.0',
    active: true,
    lines: [bl(9, 2), bl(8, 2), bl(4, 4), bl(6, 1)],
  },
  {
    id: 'bom-005',
    productCode: MDM_MATERIALS[7].code,
    productName: MDM_MATERIALS[7].name,
    version: 'V1.1',
    active: false,
    lines: [bl(9, 2), bl(8, 4), bl(4, 4), bl(6, 2), bl(11, 2)],
  },
]

/** 6 张生产工单（报工演示：posted 工单可报工，超计划量拦截） */
export const MFG_WORK_ORDERS: WorkOrder[] = [
  { id: 'wo-0028', no: 'WO-2026-0028', productName: MDM_MATERIALS[3].name, plannedQty: 40, reportedQty: 40, status: 'closed', reversed: false, timeline: buildDocTimeline('closed', false, '2026-12-05', MFG_OPS) },
  { id: 'wo-0029', no: 'WO-2026-0029', productName: MDM_MATERIALS[7].name, plannedQty: 15, reportedQty: 15, status: 'posted', reversed: false, timeline: buildDocTimeline('posted', false, '2026-12-08', MFG_OPS) },
  { id: 'wo-0030', no: 'WO-2026-0030', productName: MDM_MATERIALS[3].name, plannedQty: 100, reportedQty: 60, status: 'posted', reversed: false, timeline: buildDocTimeline('posted', false, '2026-12-12', MFG_OPS) },
  { id: 'wo-0031', no: 'WO-2026-0031', productName: MDM_MATERIALS[7].name, plannedQty: 20, reportedQty: 0, status: 'approved', reversed: false, timeline: buildDocTimeline('approved', false, '2026-12-16', MFG_OPS) },
  { id: 'wo-0032', no: 'WO-2026-0032', productName: MDM_MATERIALS[3].name, plannedQty: 60, reportedQty: 0, status: 'pending', reversed: false, timeline: buildDocTimeline('pending', false, '2026-12-18', MFG_OPS) },
  { id: 'wo-0033', no: 'WO-2026-0033', productName: MDM_MATERIALS[7].name, plannedQty: 30, reportedQty: 0, status: 'draft', reversed: false, timeline: buildDocTimeline('draft', false, '2026-12-19', MFG_OPS) },
]

/**
 * 排产建议（agentId='scheduler'，静态池——不在 AI 中心首批 5 智能体内，
 * 建议数据独立于共享池；NG2：不做 APS 有限产能优化算法，规则 + 产能负载演示）。
 */
export const MFG_SCHEDULE_SUGGESTIONS: AiSuggestion[] = [
  {
    id: 'mfg-s001',
    agentId: 'scheduler',
    agentName: '有限产能排产',
    title: '装配一线下周负载 112%，建议 WO-2026-0031 部分转移至二线',
    conclusion:
      '下周装配一线排产 448 台 / 可用产能 400 台（负载 112%）；二线负载 61% 且工艺路线兼容。建议将 WO-2026-0031（液压泵站 20 套）中 12 套转移至二线，两线负载回落至 98% / 73%。',
    traces: [
      { basisType: 'data', description: '装配一线产能 40 台/天 × 10 个工作日 = 400 台；已排 448 台' },
      { basisType: 'data', description: '装配二线可用产能 160 台/天 ×（负载 61%），工艺路线兼容校验通过' },
      { basisType: 'rule', description: '负载 > 105% 触发拆单建议（有限产能口径，NG2 不含 APS 优化求解）' },
    ],
    fundRelated: false,
    status: 'pending',
    targetRoute: '/mfg/work-order',
    createdAt: '2026-12-19 07:30:00',
  },
  {
    id: 'mfg-s002',
    agentId: 'scheduler',
    agentName: '有限产能排产',
    title: 'WO-2026-0033 建议提前至 12-22 开工',
    conclusion:
      '物料齐套率已达 98%（缺口 12-21 到货）；交期风险预测显示晚于 12-23 开工准时交付率降至 80% 以下，建议 12-22 提前开工。',
    traces: [
      { basisType: 'data', description: 'BOM 齐套检查：11 种物料到位 10.8 种，缺口行星减速机 12-21 到货' },
      { basisType: 'model', description: '交期风险预测（近 12 个月同类工单开工日 × 准时率回归）' },
      { basisType: 'rule', description: '准时交付率预测 < 85% 触发提前开工建议' },
    ],
    fundRelated: false,
    status: 'pending',
    targetRoute: '/mfg/work-order',
    createdAt: '2026-12-19 07:32:00',
  },
  {
    id: 'mfg-s003',
    agentId: 'scheduler',
    agentName: '有限产能排产',
    title: '热处理外协工序建议合并为每周 2 批',
    conclusion:
      '近 4 周外协热处理 9 批次、平均单批 6 件，低于经济批量 20 件；合并为每周 2 批后外协成本预计下降 18%（已采纳，下周排产生效）。',
    traces: [
      { basisType: 'data', description: '近 4 周外协批次 9 批 / 平均 6 件/批 / 起批费 ￥800' },
      { basisType: 'rule', description: '经济批量 = 起批费 / 单件持有成本（20 件）' },
    ],
    fundRelated: false,
    status: 'adopted',
    targetRoute: '/mfg/work-order',
    createdAt: '2026-12-16 15:00:00',
  },
]
