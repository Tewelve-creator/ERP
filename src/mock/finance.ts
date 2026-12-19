import type { DocStatus, DocTimelineEntry } from '@/types/document'
import type { ColumnDef } from '@/types/common'
import type {
  AgingRow,
  ArApItem,
  ChecklistItem,
  ReportData,
  StatementKind,
  Voucher,
  VoucherLine,
} from '@/api/finance'
import { MDM_CUSTOMERS, MDM_SUPPLIERS } from './mdm'

/** 演示「今天」：逾期判定基准 */
export const FIN_TODAY = '2026-12-19'

// ───────────────────────── 凭证 ─────────────────────────

const ACCT: Record<string, [string, string]> = {
  raw: ['1403', '原材料'],
  ap: ['2202', '应付账款'],
  cash: ['1001', '库存现金'],
  bank: ['1002', '银行存款'],
  ar: ['1122', '应收账款'],
  revenue: ['6001', '主营业务收入'],
  cost: ['6401', '主营业务成本'],
  tax: ['2221', '应交税费'],
  expense: ['6602', '管理费用'],
  fixed: ['1601', '固定资产'],
}

let lineSeq = 0
function line(acctKey: string, summary: string, debit: number, credit: number): VoucherLine {
  const [accountCode, accountName] = ACCT[acctKey]
  return { id: `vl-${++lineSeq}`, accountCode, accountName, summary, debit, credit }
}

/** 按状态生成演示时间轴（草稿→…→当前状态 的完整历史） */
function buildTimeline(status: DocStatus, reversed: boolean, date: string): DocTimelineEntry[] {
  const order: { action: DocStatus; operator: string; hour: number }[] = [
    { action: 'draft', operator: '会计·王芳', hour: 9 },
    { action: 'pending', operator: '会计·王芳', hour: 10 },
    { action: 'approved', operator: '财务经理·李强', hour: 14 },
    { action: 'posted', operator: '系统自动过账', hour: 15 },
    { action: 'closed', operator: '财务经理·李强', hour: 18 },
  ]
  const idx = order.findIndex((o) => o.action === status)
  const entries: DocTimelineEntry[] = order.slice(0, idx + 1).map((s) => ({
    action: s.action,
    operator: s.operator,
    time: `${date} ${String(s.hour).padStart(2, '0')}:00:00`,
  }))
  if (reversed) {
    entries.push({
      action: 'reversed',
      operator: '财务经理·李强',
      time: `${date} 20:00:00`,
      comment: '红冲处理，保留与原凭证关联',
    })
  }
  return entries
}

function voucher(
  seq: number,
  day: number,
  summary: string,
  source: Voucher['sourceLabel'],
  status: DocStatus,
  lines: VoucherLine[],
  reversed = false,
): Voucher {
  const no = `记-2026-12-${String(seq).padStart(4, '0')}`
  const date = `2026-12-${String(day).padStart(2, '0')}`
  return {
    id: `v-${String(seq).padStart(4, '0')}`,
    no,
    date,
    summary,
    debitTotal: lines.reduce((s, l) => s + l.debit, 0),
    status,
    reversed,
    sourceLabel: source,
    lines,
    timeline: buildTimeline(status, reversed, date),
  }
}

/** 14 张凭证（借贷平衡；状态覆盖全生命周期，含 1 张已红冲） */
export const FINANCE_VOUCHERS: Voucher[] = [
  voucher(1, 1, '采购原材料入库', '业务单据', 'posted', [
    line('raw', '钢材采购入库', 88500, 0),
    line('ap', '钢材采购入库', 0, 88500),
  ]),
  voucher(2, 2, '销售收入确认（SO-2026-0003）', '业务单据', 'posted', [
    line('ar', '应收货款', 113000, 0),
    line('revenue', '销售收入', 0, 100000),
    line('tax', '销项税额', 0, 13000),
  ]),
  voucher(3, 4, '收到货款银行转账', '业务单据', 'posted', [
    line('bank', '收杭州华腾货款', 56500, 0),
    line('ar', '收杭州华腾货款', 0, 56500),
  ]),
  voucher(4, 5, '支付 12 月行政办公费', '手工', 'posted', [
    line('expense', '办公用品采购', 12800, 0),
    line('cash', '办公用品采购', 0, 12800),
  ]),
  voucher(5, 6, '生产领料出库', '业务单据', 'posted', [
    line('cost', '生产领用钢材', 45200, 0),
    line('raw', '生产领用钢材', 0, 45200),
  ]),
  voucher(6, 8, '购入检测设备一台', '手工', 'approved', [
    line('fixed', '检测设备购置', 128000, 0),
    line('ap', '检测设备购置', 0, 128000),
  ]),
  voucher(7, 10, '销售收入确认（SO-2026-0005）', '业务单据', 'pending', [
    line('ar', '应收货款', 79100, 0),
    line('revenue', '销售收入', 0, 70000),
    line('tax', '销项税额', 0, 9100),
  ]),
  voucher(8, 11, '支付物流运费', '手工', 'pending', [
    line('expense', '12 月上旬运费', 6800, 0),
    line('bank', '12 月上旬运费', 0, 6800),
  ]),
  voucher(9, 12, '采购辅料入库', '业务单据', 'pending', [
    line('raw', '同步带/拖链入库', 23400, 0),
    line('ap', '同步带/拖链入库', 0, 23400),
  ]),
  voucher(10, 15, '预付 1 月厂房租金', '手工', 'draft', [
    line('expense', '厂房租金预付', 15000, 0),
    line('bank', '厂房租金预付', 0, 15000),
  ]),
  voucher(11, 16, '红冲更正：11 月误记差旅费', '手工', 'posted', [
    line('expense', '差旅费更正', 3200, 0),
    line('cash', '差旅费更正', 0, 3200),
  ], true),
  voucher(12, 17, '收到货款银行转账', '业务单据', 'closed', [
    line('bank', '收宁波港口物流货款', 120000, 0),
    line('ar', '收宁波港口物流货款', 0, 120000),
  ]),
  voucher(13, 18, '销售收入确认（SO-2026-0007）', '业务单据', 'draft', [
    line('ar', '应收货款', 45200, 0),
    line('revenue', '销售收入', 0, 40000),
    line('tax', '销项税额', 0, 5200),
  ]),
  voucher(14, 18, '期末结转损益', '手工', 'posted', [
    line('revenue', '结转收入', 210000, 0),
    line('cost', '结转成本', 0, 158000),
    line('expense', '结转费用', 0, 52000),
  ]),
]

// ───────────────────────── 应收应付 ─────────────────────────

interface ArApSeed {
  kind: 'ar' | 'ap'
  partyName: string
  no: string
  amount: number
  settled: number
  dueDate: string
}

const AR_AP_SEEDS: ArApSeed[] = [
  { kind: 'ar', partyName: MDM_CUSTOMERS[0].name, no: 'AR-2026-0199', amount: 86400, settled: 0, dueDate: '2026-12-20' },
  { kind: 'ar', partyName: MDM_CUSTOMERS[2].name, no: 'AR-2026-0187', amount: 120000, settled: 120000, dueDate: '2026-12-05' },
  { kind: 'ar', partyName: MDM_CUSTOMERS[1].name, no: 'AR-2026-0193', amount: 56500, settled: 20000, dueDate: '2026-12-15' },
  { kind: 'ar', partyName: MDM_CUSTOMERS[3].name, no: 'AR-2026-0201', amount: 230000, settled: 0, dueDate: '2027-01-10' },
  { kind: 'ar', partyName: MDM_CUSTOMERS[4].name, no: 'AR-2026-0178', amount: 45000, settled: 0, dueDate: '2026-11-30' },
  { kind: 'ar', partyName: MDM_CUSTOMERS[5].name, no: 'AR-2026-0205', amount: 78000, settled: 30000, dueDate: '2027-01-05' },
  { kind: 'ar', partyName: MDM_CUSTOMERS[6].name, no: 'AR-2026-0208', amount: 156000, settled: 0, dueDate: '2027-01-20' },
  { kind: 'ar', partyName: MDM_CUSTOMERS[7].name, no: 'AR-2026-0166', amount: 92000, settled: 92000, dueDate: '2026-11-20' },
  { kind: 'ar', partyName: MDM_CUSTOMERS[8].name, no: 'AR-2026-0211', amount: 64000, settled: 0, dueDate: '2027-02-01' },
  { kind: 'ap', partyName: MDM_SUPPLIERS[0].name, no: 'AP-2026-0131', amount: 88500, settled: 0, dueDate: '2026-12-28' },
  { kind: 'ap', partyName: MDM_SUPPLIERS[1].name, no: 'AP-2026-0127', amount: 128000, settled: 50000, dueDate: '2026-12-10' },
  { kind: 'ap', partyName: MDM_SUPPLIERS[4].name, no: 'AP-2026-0135', amount: 36800, settled: 36800, dueDate: '2026-12-01' },
  { kind: 'ap', partyName: MDM_SUPPLIERS[5].name, no: 'AP-2026-0139', amount: 54200, settled: 0, dueDate: '2027-01-15' },
  { kind: 'ap', partyName: MDM_SUPPLIERS[7].name, no: 'AP-2026-0142', amount: 71000, settled: 20000, dueDate: '2026-12-18' },
  { kind: 'ap', partyName: MDM_SUPPLIERS[9].name, no: 'AP-2026-0146', amount: 98500, settled: 0, dueDate: '2027-01-25' },
  { kind: 'ap', partyName: MDM_SUPPLIERS[2].name, no: 'AP-2026-0118', amount: 45600, settled: 45600, dueDate: '2026-11-25' },
]

export const FINANCE_AR_AP: ArApItem[] = AR_AP_SEEDS.map((s, i) => {
  const outstanding = s.amount - s.settled
  return {
    id: `aa-${String(i + 1).padStart(4, '0')}`,
    kind: s.kind,
    partyName: s.partyName,
    no: s.no,
    amount: s.amount,
    settled: s.settled,
    outstanding,
    dueDate: s.dueDate,
    overdue: outstanding > 0 && s.dueDate <= FIN_TODAY,
  }
})

// ───────────────────────── 账龄 ─────────────────────────

export const FINANCE_AGING: AgingRow[] = [
  { partyName: MDM_CUSTOMERS[0].name, notDue: 230000, d0_30: 86400, d31_60: 0, d61_90: 0, d90p: 0, total: 316400 },
  { partyName: MDM_CUSTOMERS[1].name, notDue: 0, d0_30: 36500, d31_60: 0, d61_90: 0, d90p: 0, total: 36500 },
  { partyName: MDM_CUSTOMERS[4].name, notDue: 0, d0_30: 0, d31_60: 45000, d61_90: 0, d90p: 0, total: 45000 },
  { partyName: MDM_CUSTOMERS[5].name, notDue: 48000, d0_30: 0, d31_60: 0, d61_90: 0, d90p: 0, total: 48000 },
  { partyName: MDM_CUSTOMERS[6].name, notDue: 156000, d0_30: 0, d31_60: 0, d61_90: 0, d90p: 0, total: 156000 },
  { partyName: MDM_CUSTOMERS[8].name, notDue: 64000, d0_30: 0, d31_60: 0, d61_90: 0, d90p: 18600, total: 82600 },
  { partyName: MDM_CUSTOMERS[9].name, notDue: 0, d0_30: 22000, d31_60: 0, d61_90: 31500, d90p: 0, total: 53500 },
  { partyName: MDM_CUSTOMERS[10].name, notDue: 0, d0_30: 0, d31_60: 0, d61_90: 0, d90p: 27800, total: 27800 },
]

// ───────────────────────── 结账检查清单（FIN-004） ─────────────────────────

export const FINANCE_CHECKLIST: ChecklistItem[] = [
  { id: 'c1', name: '全部凭证已过账', passed: true, detail: '14/14 已过账，凭证号连续无缺号' },
  { id: 'c2', name: '银行存款对账完成', passed: false, detail: '2 笔未达账项未处理（见 AI 应收对账建议）' },
  { id: 'c3', name: '应收应付对账确认', passed: false, detail: '3 家客户对账单未回签确认' },
  { id: 'c4', name: '固定资产折旧计提', passed: true, detail: '本月 12 项资产已计提折旧并生成凭证' },
  { id: 'c5', name: '损益结转完成', passed: true, detail: '记-2026-12-0014 已结转' },
]

// ───────────────────────── 三大报表（FIN-501） ─────────────────────────

const PERIOD_SCALE: Record<string, number> = { '2026-12': 1, '2026-11': 0.93, '2026-Q4': 2.9 }
const ORG_SCALE: Record<string, number> = { group: 1, suzhou: 0.55, shanghai: 0.45 }

/** [科目, 期末, 期初]；资产合计 = 负债 + 权益 = 8,830,000（平衡演示） */
const BALANCE_BASE: [string, number, number][] = [
  ['货币资金', 2860000, 2725200],
  ['应收账款', 1240000, 1160000],
  ['存货', 1530000, 1472000],
  ['固定资产', 3200000, 3268000],
  ['短期借款', 1000000, 1000000],
  ['应付账款', 980000, 941000],
  ['应交税费', 210000, 196000],
  ['实收资本', 5000000, 5000000],
  ['未分配利润', 1640000, 1487200],
]
const BALANCE_ASSET_TOTAL: [number, number] = [8830000, 8625200]

const INCOME_BASE: [string, number][] = [
  ['一、营业收入', 1284500],
  ['减：营业成本', 916700],
  ['税金及附加', 32400],
  ['销售费用', 86300],
  ['管理费用', 121500],
  ['研发费用', 64000],
  ['财务费用', 12800],
  ['二、营业利润', 50800],
  ['加：营业外收入', 2000],
  ['三、利润总额', 52800],
  ['减：所得税费用', 13200],
  ['四、净利润', 39600],
]

const CASHFLOW_BASE: [string, number][] = [
  ['经营活动现金流量净额', 312800],
  ['投资活动现金流量净额', -128000],
  ['筹资活动现金流量净额', -50000],
  ['现金及等价物净增加额', 134800],
]

export function buildStatement(kind: StatementKind, period: string, orgId: string): ReportData {
  const scale = (PERIOD_SCALE[period] ?? 1) * (ORG_SCALE[orgId] ?? 1)
  const fmt = (n: number) => Math.round(n * scale).toLocaleString()

  if (kind === 'balance') {
    const columns: ColumnDef[] = [
      { prop: 'item', label: '科目', width: 220 },
      { prop: 'end', label: '期末余额（元）' },
      { prop: 'begin', label: '年初余额（元）' },
    ]
    return {
      columns,
      rows: BALANCE_BASE.map(([item, end, begin]) => ({ item, end: fmt(end), begin: fmt(begin) })),
      summaryRow: {
        item: '资产总计（= 负债 + 权益）',
        end: fmt(BALANCE_ASSET_TOTAL[0]),
        begin: fmt(BALANCE_ASSET_TOTAL[1]),
      },
    }
  }
  if (kind === 'income') {
    const columns: ColumnDef[] = [
      { prop: 'item', label: '项目', width: 220 },
      { prop: 'current', label: '本期金额（元）' },
      { prop: 'ytd', label: '本年累计（元）' },
    ]
    return {
      columns,
      rows: INCOME_BASE.map(([item, v]) => ({ item, current: fmt(v), ytd: fmt(v * 11.2) })),
      summaryRow: { item: '净利润', current: fmt(39600), ytd: fmt(39600 * 11.2) },
    }
  }
  const columns: ColumnDef[] = [
    { prop: 'item', label: '项目', width: 260 },
    { prop: 'current', label: '本期金额（元）' },
    { prop: 'ytd', label: '本年累计（元）' },
  ]
  return {
    columns,
    rows: CASHFLOW_BASE.map(([item, v]) => ({ item, current: fmt(v), ytd: fmt(v * 11.2) })),
    summaryRow: { item: '期末现金及等价物余额', current: fmt(2860000), ytd: fmt(2860000) },
  }
}
