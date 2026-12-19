/** 角色（规格 §3.2 角色定义表）；menus = 可见一级导航 menuKey 白名单（含演示组 patterns） */
export interface RoleInfo {
  id: string
  name: string
  description: string
  readonly: boolean
  menus: string[]
}

const ALL_MENUS = [
  'workbench',
  'finance',
  'scm',
  'mfg',
  'crm',
  'pm',
  'hrm',
  'bi',
  'ai',
  'mdm',
  'system',
  'portal',
  'lowcode',
  'patterns',
]

export const ROLES: RoleInfo[] = [
  {
    id: 'platform-admin',
    name: '平台管理员',
    description: 'SaaS 平台运营者：租户生命周期、开放平台、全局审计',
    readonly: false,
    menus: ['workbench', 'system', 'portal', 'patterns'],
  },
  {
    id: 'tenant-admin',
    name: '租户管理员',
    description: '租户内最高权限：组织、角色、集成与全部业务模块',
    readonly: false,
    menus: [...ALL_MENUS],
  },
  {
    id: 'finance',
    name: '财务经理',
    description: '总账、应收应付、成本、税务、报表审核',
    readonly: false,
    menus: ['workbench', 'finance', 'mdm', 'ai', 'bi', 'patterns'],
  },
  {
    id: 'purchase',
    name: '采购经理',
    description: '请购、采购订单、收货、供应商维护',
    readonly: false,
    menus: ['workbench', 'scm', 'mdm', 'ai', 'patterns'],
  },
  {
    id: 'sales',
    name: '销售经理',
    description: '线索、商机、报价、销售订单、发货、回款',
    readonly: false,
    menus: ['workbench', 'crm', 'scm', 'mdm', 'ai', 'patterns'],
  },
  {
    id: 'warehouse',
    name: '库管经理',
    description: '出入库、盘点、调拨、库位、库存查询',
    readonly: false,
    menus: ['workbench', 'scm', 'mdm', 'patterns'],
  },
  {
    id: 'production',
    name: '生产计划员',
    description: '生产计划、工单、报工、领退料',
    readonly: false,
    menus: ['workbench', 'mfg', 'scm', 'mdm', 'patterns'],
  },
  {
    id: 'project',
    name: '项目负责人',
    description: '项目立项、预算、执行、成本归集',
    readonly: false,
    menus: ['workbench', 'pm', 'finance', 'bi', 'patterns'],
  },
  {
    id: 'analyst',
    name: '数据分析师',
    description: '报表查看、自助分析、仪表盘（只读）',
    readonly: true,
    menus: ['workbench', 'bi', 'finance', 'patterns'],
  },
  {
    id: 'auditor',
    name: '审计员',
    description: '查看审计日志与关键操作记录（只读）',
    readonly: true,
    menus: ['workbench', 'finance', 'scm', 'system', 'patterns'],
  },
]

export function findRole(id: string): RoleInfo | undefined {
  return ROLES.find((r) => r.id === id)
}
