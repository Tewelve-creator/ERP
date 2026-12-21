import type { SearchHit } from '@/api/search'
import { MDM_CUSTOMERS, MDM_MATERIALS, MDM_SUPPLIERS } from './mdm'
import { FINANCE_VOUCHERS } from './finance'
import { SCM_POS, SCM_SOS } from './scm'
import { CRM_QUOTES } from './crm'

/**
 * 全局搜索数据源（任务 11 起聚合真实模块 mock；单据种子在任务 12/13 建成后同样聚合）。
 * 匹配 = 编码+名称小写 includes；每类型最多 5 条；空 keyword 返回 []。
 */
interface SeedRow {
  type: SearchHit['type']
  match: string
  label: string
  sub: string
  route: string
}

/** 单据种子：凭证/采购订单/销售订单均已聚合真实模块 mock（任务 12/13） */
const DOC_SEEDS: SeedRow[] = [
  ...SCM_POS.map((p) => ({
    type: 'doc' as const,
    match: `${p.no} ${p.supplierName}`.toLowerCase(),
    label: p.no,
    sub: `采购订单 · ${p.supplierName}`,
    route: `/scm/po/${p.id}`,
  })),
  ...SCM_SOS.map((s) => ({
    type: 'doc' as const,
    match: `${s.no} ${s.customerName}`.toLowerCase(),
    label: s.no,
    sub: `销售订单 · ${s.customerName}`,
    route: `/scm/so/${s.id}`,
  })),
  ...CRM_QUOTES.map((q) => ({
    type: 'doc' as const,
    match: `${q.no} ${q.customerName}`.toLowerCase(),
    label: `报价单 ${q.no}`,
    sub: `销售报价 · ${q.customerName}`,
    route: `/crm/quote/${q.id}`,
  })),
  ...FINANCE_VOUCHERS.map((v) => ({
    type: 'doc' as const,
    match: `${v.no} ${v.summary}`.toLowerCase(),
    label: `凭证 ${v.no}`,
    sub: `总账凭证 · ${v.summary}`,
    route: `/finance/voucher/${v.id}`,
  })),
]

function mdmSeeds(): SeedRow[] {
  return [
    ...MDM_MATERIALS.map((m) => ({
      type: 'material' as const,
      match: `${m.code} ${m.name} ${m.spec}`.toLowerCase(),
      label: m.name,
      sub: `${m.code} · ${m.category}`,
      route: `/mdm/material/${m.code}`,
    })),
    ...MDM_CUSTOMERS.map((c) => ({
      type: 'customer' as const,
      match: `${c.code} ${c.name}`.toLowerCase(),
      label: c.name,
      sub: `${c.code} · ${c.contact}`,
      route: `/mdm/customer/${c.code}`,
    })),
    ...MDM_SUPPLIERS.map((s) => ({
      type: 'supplier' as const,
      match: `${s.code} ${s.name}`.toLowerCase(),
      label: s.name,
      sub: `${s.code} · ${s.category}`,
      route: `/mdm/supplier/${s.code}`,
    })),
  ]
}

const TYPE_ORDER: SearchHit['type'][] = ['doc', 'customer', 'material', 'supplier']

export function searchHits(keyword: string): SearchHit[] {
  const kw = keyword.trim().toLowerCase()
  if (!kw) return []
  const all: SeedRow[] = [...DOC_SEEDS, ...mdmSeeds()]
  const out: SearchHit[] = []
  for (const t of TYPE_ORDER) {
    const hits = all.filter((s) => s.type === t && s.match.includes(kw)).slice(0, 5)
    for (const h of hits) out.push({ type: h.type, label: h.label, sub: h.sub, route: h.route })
  }
  return out
}
