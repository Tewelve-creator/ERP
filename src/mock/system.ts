import type { AuditLogEntry, OrgNode, Tenant } from '@/api/system'

/** 租户列表（TEN-002 生命周期：trial→active→suspended→cancelled + trial→cancelled） */
export const SYSTEM_TENANTS: Tenant[] = [
  {
    id: 't-0001',
    name: '杭州华腾机械有限公司',
    status: 'active',
    plan: '旗舰版',
    region: '中国区',
    users: 186,
    storageGb: 420,
    apiCalls: 1284500,
  },
  {
    id: 't-0002',
    name: '苏州精密仪器厂',
    status: 'active',
    plan: '专业版',
    region: '中国区',
    users: 92,
    storageGb: 180,
    apiCalls: 653200,
  },
  {
    id: 't-0003',
    name: '宁波港口物流有限公司',
    status: 'trial',
    plan: '免费试用',
    region: '中国区',
    users: 15,
    storageGb: 8,
    apiCalls: 21400,
  },
  {
    id: 't-0004',
    name: 'Huateng Precision (SEA) Pte. Ltd.',
    status: 'active',
    plan: '专业版',
    region: '新加坡区',
    users: 47,
    storageGb: 96,
    apiCalls: 318700,
  },
  {
    id: 't-0005',
    name: '南京自动化研究所',
    status: 'suspended',
    plan: '标准版',
    region: '中国区',
    users: 38,
    storageGb: 64,
    apiCalls: 152300,
  },
  {
    id: 't-0006',
    name: '无锡传动技术有限公司',
    status: 'trial',
    plan: '免费试用',
    region: '中国区',
    users: 9,
    storageGb: 3,
    apiCalls: 8200,
  },
  {
    id: 't-0007',
    name: '合肥智能装备有限公司',
    status: 'cancelled',
    plan: '标准版',
    region: '中国区',
    users: 0,
    storageGb: 0,
    apiCalls: 0,
  },
  {
    id: 't-0008',
    name: '青岛重工集团',
    status: 'active',
    plan: '旗舰版',
    region: '中国区',
    users: 233,
    storageGb: 610,
    apiCalls: 1902400,
  },
]

/** 组织架构（TEN-101 四级：集团→公司→事业部→部门） */
export const SYSTEM_ORG_TREE: OrgNode[] = [
  {
    id: 'org-001',
    name: '华腾智造集团',
    type: '集团',
    children: [
      {
        id: 'org-010',
        name: '杭州华腾机械有限公司',
        type: '公司',
        children: [
          {
            id: 'org-110',
            name: '精密装备事业部',
            type: '事业部',
            children: [
              { id: 'org-111', name: '装配一车间', type: '部门' },
              { id: 'org-112', name: '装配二车间', type: '部门' },
              { id: 'org-113', name: '质检部', type: '部门' },
            ],
          },
          {
            id: 'org-120',
            name: '供应链事业部',
            type: '事业部',
            children: [
              { id: 'org-121', name: '采购部', type: '部门' },
              { id: 'org-122', name: '仓储物流部', type: '部门' },
            ],
          },
          {
            id: 'org-130',
            name: '职能中心',
            type: '事业部',
            children: [
              { id: 'org-131', name: '财务部', type: '部门' },
              { id: 'org-132', name: '人力资源部', type: '部门' },
              { id: 'org-133', name: '信息技术部', type: '部门' },
            ],
          },
        ],
      },
      {
        id: 'org-020',
        name: 'Huateng Precision (SEA) Pte. Ltd.',
        type: '公司',
        children: [
          {
            id: 'org-210',
            name: '海外销售事业部',
            type: '事业部',
            children: [
              { id: 'org-211', name: '新加坡办事处', type: '部门' },
              { id: 'org-212', name: '售后服务部', type: '部门' },
            ],
          },
        ],
      },
    ],
  },
]

/** 权限域（key = menuKey，与 role.menus 一致 → 矩阵由 menus 推导，TEN-103） */
export const SYSTEM_ROLE_PERMS: { key: string; name: string }[] = [
  { key: 'workbench', name: '工作台' },
  { key: 'finance', name: '财务' },
  { key: 'scm', name: '供应链' },
  { key: 'mfg', name: '生产制造' },
  { key: 'crm', name: '客户关系' },
  { key: 'pm', name: '项目管理' },
  { key: 'hrm', name: '人力资源' },
  { key: 'bi', name: 'BI 报表' },
  { key: 'ai', name: 'AI 智能体中心' },
  { key: 'mdm', name: '主数据' },
  { key: 'system', name: '系统设置' },
  { key: 'portal', name: '开放平台' },
  { key: 'lowcode', name: '低代码' },
  { key: 'patterns', name: '模式演示' },
]

/** 确定性伪哈希（16 位 hex；仅演示哈希链概念，非密码学安全） */
function pseudoHash(input: string): string {
  let h1 = 0xdeadbeef
  let h2 = 0x41c6ce57
  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i)
    h1 = Math.imul(h1 ^ ch, 2654435761)
    h2 = Math.imul(h2 ^ ch, 1597334677)
  }
  h1 = Math.imul(h1 ^ (h1 >>> 16), 2246822507)
  h2 = Math.imul(h2 ^ (h2 >>> 13), 3266489909)
  return (h2 >>> 0).toString(16).padStart(8, '0') + (h1 >>> 0).toString(16).padStart(8, '0')
}

const AUDIT_SEED: Omit<AuditLogEntry, 'hash' | 'prevHash'>[] = [
  { id: 'log-001', time: '2026-12-19 11:58:31', actor: '平台管理员·高翔', action: '租户停用', target: '南京自动化研究所（t-0005）', result: '成功' },
  { id: 'log-002', time: '2026-12-19 11:42:12', actor: 'AI·发票三单匹配', action: '三单匹配拦截', target: 'PO-2026-0003 / 发票 INV-2026-088', result: '拦截' },
  { id: 'log-003', time: '2026-12-19 10:47:05', actor: '财务经理·林芳', action: '凭证过账', target: '记-2026-12-0012', result: '成功' },
  { id: 'log-004', time: '2026-12-19 10:15:22', actor: '租户管理员·郑智', action: '查看 App Secret', target: 'app_dingtalk（二次确认通过）', result: '成功' },
  { id: 'log-005', time: '2026-12-19 09:58:40', actor: '库管经理·周斌', action: '盘点单过账', target: 'PD-2026-0010（自动生成调整凭证）', result: '成功' },
  { id: 'log-006', time: '2026-12-19 09:31:17', actor: '采购经理·赵刚', action: '采购订单审批', target: 'PO-2026-0002', result: '成功' },
  { id: 'log-007', time: '2026-12-19 09:02:55', actor: '财务经理·林芳', action: '凭证红冲', target: '记-2026-12-0009 → 生成红冲凭证', result: '成功' },
  { id: 'log-008', time: '2026-12-18 17:44:03', actor: '销售员·吴倩', action: '销售订单提交', target: 'SO-2026-0008', result: '成功' },
  { id: 'log-009', time: '2026-12-18 16:20:31', actor: 'AI·供应商准入审核', action: '准入预审建议', target: '区域贸易商 A（SUP-0013）', result: '仅建议' },
  { id: 'log-010', time: '2026-12-18 15:11:49', actor: '未知用户 10.20.3.41', action: '登录失败（密码错误 ×5）', target: '账号 finance-demo', result: '失败' },
  { id: 'log-011', time: '2026-12-18 14:05:09', actor: '资金会计·何俊', action: '收款核销（双人复核）', target: 'SK-2026-0031 / AR-2026-0203', result: '成功' },
  { id: 'log-012', time: '2026-12-18 10:26:38', actor: '租户管理员·郑智', action: '角色权限变更', target: '数据分析师：+BI 报表导出', result: '成功' },
]

/** 平台审计日志（SEC-106：追加写 + 哈希链防篡改；entry[i].prevHash === entry[i-1].hash） */
export const SYSTEM_AUDIT_LOGS: AuditLogEntry[] = (() => {
  let prev = '0000000000000000'
  return AUDIT_SEED.map((e) => {
    const hash = pseudoHash(`${prev}|${e.time}|${e.actor}|${e.action}|${e.target}|${e.result}`)
    const entry: AuditLogEntry = { ...e, hash, prevHash: prev }
    prev = hash
    return entry
  })
})()
