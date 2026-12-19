import type { SearchHit } from '@/api/search'

/**
 * 全局搜索最小种子集（任务 5 钉死：3 单据 + 3 客户 + 3 物料 + 2 供应商）。
 * 任务 11~13 完成后改为从各模块 mock 聚合真实数据。
 */
interface SeedRow {
  type: SearchHit['type']
  /** 匹配文本：编码 + 名称的小写拼接 */
  match: string
  label: string
  sub: string
  route: string
}

const SEEDS: SeedRow[] = [
  {
    type: 'doc',
    match: 'po-2026-0001',
    label: 'PO-2026-0001',
    sub: '采购订单 · 沙钢集团有限公司',
    route: '/scm/po/po-0001',
  },
  {
    type: 'doc',
    match: 'so-2026-0007',
    label: 'SO-2026-0007',
    sub: '销售订单 · 杭州华腾机械有限公司',
    route: '/scm/so/so-0007',
  },
  {
    type: 'doc',
    match: '记-2026-12-0003 v-0003 凭证',
    label: '凭证 记-2026-12-0003',
    sub: '总账凭证 · 采购钢材入库',
    route: '/finance/voucher/v-0003',
  },
  {
    type: 'customer',
    match: 'cus-0001 杭州华腾机械有限公司',
    label: '杭州华腾机械有限公司',
    sub: 'CUS-0001 · 重要客户',
    route: '/mdm/customer/cus-0001',
  },
  {
    type: 'customer',
    match: 'cus-0002 苏州精密仪器厂',
    label: '苏州精密仪器厂',
    sub: 'CUS-0002 · 一般客户',
    route: '/mdm/customer/cus-0002',
  },
  {
    type: 'customer',
    match: 'cus-0003 宁波港口物流有限公司',
    label: '宁波港口物流有限公司',
    sub: 'CUS-0003 · 战略客户',
    route: '/mdm/customer/cus-0003',
  },
  {
    type: 'supplier',
    match: 'sup-0001 沙钢集团有限公司',
    label: '沙钢集团有限公司',
    sub: 'SUP-0001 · 原材料',
    route: '/mdm/supplier/sup-0001',
  },
  {
    type: 'supplier',
    match: 'sup-0002 宝钢华东贸易',
    label: '宝钢华东贸易',
    sub: 'SUP-0002 · 原材料',
    route: '/mdm/supplier/sup-0002',
  },
  {
    type: 'material',
    match: 'mat-gg-0001 冷轧钢板 spcc-1.0',
    label: '冷轧钢板 SPCC-1.0',
    sub: 'MAT-GG-0001 · 原材料',
    route: '/mdm/material/mat-0001',
  },
  {
    type: 'material',
    match: 'mat-gg-0002 不锈钢管 304-φ25',
    label: '不锈钢管 304-Φ25',
    sub: 'MAT-GG-0002 · 原材料',
    route: '/mdm/material/mat-0002',
  },
  {
    type: 'material',
    match: 'mat-dz-0003 伺服电机 750w',
    label: '伺服电机 750W',
    sub: 'MAT-DZ-0003 · 电子件',
    route: '/mdm/material/mat-0003',
  },
]

const TYPE_ORDER: SearchHit['type'][] = ['doc', 'customer', 'material', 'supplier']

/** code+name 不区分大小写 includes 匹配；每类型最多 5 条；空 keyword 返回 [] */
export function searchHits(keyword: string): SearchHit[] {
  const kw = keyword.trim().toLowerCase()
  if (!kw) return []
  const out: SearchHit[] = []
  for (const t of TYPE_ORDER) {
    const hits = SEEDS.filter((s) => s.type === t && s.match.includes(kw)).slice(0, 5)
    for (const h of hits) out.push({ type: h.type, label: h.label, sub: h.sub, route: h.route })
  }
  return out
}
