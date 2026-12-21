import type { Lead, Opportunity, Quote } from '@/api/crm'
import type { DocLine } from '@/types/document'
import { MDM_CUSTOMERS, MDM_MATERIALS } from './mdm'
import { buildDocTimeline } from './timeline'

const SALES_OPS = {
  draft: '销售员·吴倩',
  pending: '销售员·吴倩',
  approved: '销售经理·孙丽',
  posted: '系统自动过账',
  closed: '销售经理·孙丽',
}

/** 10 条商机，覆盖 5 阶段（看板列头计数/金额合计演示） */
export const CRM_OPPORTUNITIES: Opportunity[] = [
  { id: 'op-001', name: '行星减速机年度框架采购', customerName: MDM_CUSTOMERS[0].name, stage: '商务谈判', amount: 860000, winRate: 0.7, owner: '销售经理·孙丽' },
  { id: 'op-002', name: '自动化产线轴承集采', customerName: MDM_CUSTOMERS[1].name, stage: '方案报价', amount: 420000, winRate: 0.5, owner: '销售员·吴倩' },
  { id: 'op-003', name: '港口设备液压站配套', customerName: MDM_CUSTOMERS[2].name, stage: '需求确认', amount: 1250000, winRate: 0.3, owner: '销售员·郑凯' },
  { id: 'op-004', name: '电气柜 PLC 模块替换', customerName: MDM_CUSTOMERS[3].name, stage: '初步接触', amount: 180000, winRate: 0.1, owner: '销售员·吴倩' },
  { id: 'op-005', name: '实验室精密丝杠采购', customerName: MDM_CUSTOMERS[4].name, stage: '需求确认', amount: 96000, winRate: 0.35, owner: '销售员·郑凯' },
  { id: 'op-006', name: '传动部件区域代理', customerName: MDM_CUSTOMERS[5].name, stage: '方案报价', amount: 640000, winRate: 0.55, owner: '销售经理·孙丽' },
  { id: 'op-007', name: '智能装备导轨批量单', customerName: MDM_CUSTOMERS[6].name, stage: '商务谈判', amount: 310000, winRate: 0.75, owner: '销售员·吴倩' },
  { id: 'op-008', name: '重工集团伺服系统年单', customerName: MDM_CUSTOMERS[7].name, stage: '赢单', amount: 1580000, winRate: 1, owner: '销售经理·孙丽' },
  { id: 'op-009', name: '光电设备同步带供货', customerName: MDM_CUSTOMERS[8].name, stage: '初步接触', amount: 75000, winRate: 0.15, owner: '销售员·郑凯' },
  { id: 'op-010', name: '航空零部件刀具辅料', customerName: MDM_CUSTOMERS[9].name, stage: '需求确认', amount: 230000, winRate: 0.25, owner: '销售员·吴倩' },
]

/** 12 条线索（new/following/converted/dropped 全状态覆盖） */
export const CRM_LEADS: Lead[] = [
  { id: 'ld-0001', name: '常州东风轴承厂（刘先生）', source: '官网表单', status: 'new', owner: '销售员·郑凯', createdAt: '2026-12-19' },
  { id: 'ld-0002', name: '宁波海天塑机（采购部）', source: '展会', status: 'following', owner: '销售员·吴倩', createdAt: '2026-12-17' },
  { id: 'ld-0003', name: '芜湖埃夫特机器人（王工）', source: '400 热线', status: 'following', owner: '销售员·郑凯', createdAt: '2026-12-16' },
  { id: 'ld-0004', name: '杭州华腾机械二厂扩建', source: '老客户转介绍', status: 'converted', owner: '销售经理·孙丽', createdAt: '2026-12-12' },
  { id: 'ld-0005', name: '佛山陶瓷设备商行', source: '网络广告', status: 'dropped', owner: '销售员·吴倩', createdAt: '2026-12-10' },
  { id: 'ld-0006', name: '西安重机研究所', source: '展会', status: 'new', owner: '销售员·郑凯', createdAt: '2026-12-15' },
  { id: 'ld-0007', name: '合肥熔安动力（设备科）', source: '电话拜访', status: 'following', owner: '销售员·吴倩', createdAt: '2026-12-14' },
  { id: 'ld-0008', name: '苏州绿的谐波（供应链）', source: '官网表单', status: 'converted', owner: '销售经理·孙丽', createdAt: '2026-12-08' },
  { id: 'ld-0009', name: '重庆水泵厂有限责任公司', source: '400 热线', status: 'new', owner: '销售员·郑凯', createdAt: '2026-12-18' },
  { id: 'ld-0010', name: '天津百利电气（技改办）', source: '网络广告', status: 'following', owner: '销售员·吴倩', createdAt: '2026-12-13' },
  { id: 'ld-0011', name: '温州瑞明工业零部件', source: '电话拜访', status: 'converted', owner: '销售员·郑凯', createdAt: '2026-12-05' },
  { id: 'ld-0012', name: '沈阳机床附件厂', source: '展会', status: 'new', owner: '销售员·吴倩', createdAt: '2026-12-19' },
]

/** [物料下标, 数量, 单价] → DocLine[]（金额自动计算） */
function lines(specs: [number, number, number][]): DocLine[] {
  return specs.map(([mi, qty, price], i) => {
    const m = MDM_MATERIALS[mi]
    return {
      id: `ql-${mi}-${i}-${qty}`,
      code: m.code,
      name: m.name,
      qty,
      unit: m.unit,
      price,
      amount: Math.round(qty * price * 100) / 100,
    }
  })
}

function quote(
  id: string,
  no: string,
  cusIdx: number,
  status: Quote['status'],
  day: number,
  specs: [number, number, number][],
): Quote {
  const ls = lines(specs)
  const date = `2026-12-${String(day).padStart(2, '0')}`
  return {
    id,
    no,
    customerName: MDM_CUSTOMERS[cusIdx].name,
    amount: Math.round(ls.reduce((s, l) => s + l.amount, 0) * 100) / 100,
    status,
    reversed: false,
    lines: ls,
    timeline: buildDocTimeline(status, false, date, SALES_OPS),
  }
}

/** 3 张报价单：q-0001 已审核（「转销售订单」演示入口，DEV-CRM-02） */
export const CRM_QUOTES: Quote[] = [
  quote('q-0001', 'BJ-2026-0007', 0, 'approved', 15, [[3, 20, 3600], [10, 100, 45]]),
  quote('q-0002', 'BJ-2026-0008', 8, 'pending', 17, [[6, 4, 3800], [4, 200, 23.5]]),
  quote('q-0003', 'BJ-2026-0009', 9, 'draft', 18, [[8, 30, 245], [9, 20, 390]]),
]
