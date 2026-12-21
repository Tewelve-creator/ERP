import { filterByKeyword, mockRequest, paginate } from './request'
import { SYSTEM_AUDIT_LOGS, SYSTEM_ORG_TREE, SYSTEM_ROLE_PERMS, SYSTEM_TENANTS } from '@/mock/system'
import type { PageQuery, PageResult } from '@/types/common'

/** 租户（TEN-002 生命周期 / CMP-102 数据驻留 / TEN-004 用量计量） */
export interface Tenant {
  id: string
  name: string
  status: 'trial' | 'active' | 'suspended' | 'cancelled'
  plan: string
  region: '中国区' | '新加坡区'
  users: number
  storageGb: number
  apiCalls: number
}

export const TENANT_STATUS_LABEL: Record<Tenant['status'], string> = {
  trial: '试用',
  active: '正式',
  suspended: '停用',
  cancelled: '注销',
}

/** 状态机合法转换（TEN-002：trial→active→suspended→cancelled + trial→cancelled） */
export const TENANT_TRANSITIONS: Record<Tenant['status'], Tenant['status'][]> = {
  trial: ['active', 'cancelled'],
  active: ['suspended'],
  suspended: ['cancelled'],
  cancelled: [],
}

/** 组织节点（TEN-101 四级；结构兼容 types/org OrgNodeData，OrgTree 组件直接可用） */
export interface OrgNode {
  id: string
  name: string
  type: '集团' | '公司' | '事业部' | '部门'
  children?: OrgNode[]
}

/** 平台审计日志条目（SEC-106：哈希链，prevHash 指向上一条 hash） */
export interface AuditLogEntry {
  id: string
  time: string
  actor: string
  action: string
  target: string
  result: string
  hash: string
  prevHash: string
}

export function getTenants(q: PageQuery): Promise<PageResult<Tenant>> {
  return mockRequest(() => {
    let rows = filterByKeyword(SYSTEM_TENANTS, q.keyword as string | undefined, (t) =>
      `${t.name} ${t.plan}`.toLowerCase(),
    )
    if (typeof q.status === 'string' && q.status) rows = rows.filter((t) => t.status === q.status)
    return paginate(structuredClone(rows), q.page, q.size)
  }, 250)
}

export function transitionTenant(id: string, to: Tenant['status']): Promise<Tenant> {
  return mockRequest(() => {
    const t = SYSTEM_TENANTS.find((x) => x.id === id)
    if (!t) throw new Error(`租户不存在: ${id}`)
    if (!TENANT_TRANSITIONS[t.status].includes(to)) {
      throw new Error(
        `非法状态转换：${TENANT_STATUS_LABEL[t.status]} 不能转为 ${TENANT_STATUS_LABEL[to]}（TEN-002）`,
      )
    }
    t.status = to
    if (to === 'cancelled') {
      t.users = 0
      t.storageGb = 0
      t.apiCalls = 0
    }
    return structuredClone(t)
  }, 300)
}

export function getOrgTree(): Promise<OrgNode[]> {
  return mockRequest(() => structuredClone(SYSTEM_ORG_TREE), 250)
}

/** 权限域清单（key = menuKey；矩阵 ✓/— 由 role.menus 推导，TEN-103） */
export function getRolePerms(): Promise<{ key: string; name: string }[]> {
  return mockRequest(() => structuredClone(SYSTEM_ROLE_PERMS), 200)
}

export function getAuditLogs(q: PageQuery): Promise<PageResult<AuditLogEntry>> {
  return mockRequest(() => {
    const rows = filterByKeyword(SYSTEM_AUDIT_LOGS, q.keyword as string | undefined, (l) =>
      `${l.actor} ${l.action} ${l.target} ${l.result}`.toLowerCase(),
    )
    return paginate(structuredClone(rows), q.page, q.size)
  }, 250)
}
