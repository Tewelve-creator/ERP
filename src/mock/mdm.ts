import type { Customer, Material, Supplier } from '@/api/mdm'

/** 物料类别 → 编码段（编码规则：MAT-大类 2 位-流水 4 位，见 DEV-MDM-01） */
const CAT_CODE: Record<string, string> = {
  原材料: 'GG',
  电子件: 'DZ',
  结构件: 'JG',
  辅料: 'FZ',
}

/** [名称, 规格, 单位, 类别, 安全库存] */
const MATERIAL_BASE: [string, string, string, string, number][] = [
  ['冷轧钢板 SPCC-1.0', '1.0×1250×2500', '张', '原材料', 150],
  ['不锈钢管 304-Φ25', 'Φ25×2.0', '根', '原材料', 120],
  ['伺服电机 750W', 'SV-750', '台', '电子件', 45],
  ['行星减速机 PLF60', 'PLF60-1:10', '台', '电子件', 30],
  ['深沟球轴承 6204', '6204-2RS', '套', '电子件', 300],
  ['铝合金型材 6063', '6063-T5 40×40', '米', '原材料', 500],
  ['PLC 模块 CPU226', 'CPU226 DC/DC/DC', '块', '电子件', 20],
  ['液压泵站 YB-25', 'YB-25MPa', '套', '结构件', 15],
  ['直线导轨 HGR20', 'HGR20-2000mm', '根', '结构件', 60],
  ['滚珠丝杠 SFU1605', 'SFU1605-1500mm', '根', '结构件', 40],
  ['同步带 HTD5M', 'HTD5M-1500', '条', '辅料', 200],
  ['拖链 TL-25', 'TL-25×57', '米', '辅料', 150],
]

/** 32 条物料（12 种基础物料 × 批次变体，会话内稳定） */
export const MDM_MATERIALS: Material[] = Array.from({ length: 32 }, (_, i) => {
  const [name, spec, unit, category, safetyStock] = MATERIAL_BASE[i % MATERIAL_BASE.length]
  const batch = Math.floor(i / MATERIAL_BASE.length)
  return {
    code: `MAT-${CAT_CODE[category]}-${String(i + 1).padStart(4, '0')}`,
    name: batch > 0 ? `${name}（批次 ${batch + 1}）` : name,
    spec,
    unit,
    category,
    safetyStock: safetyStock * (batch + 1),
    status: i % 16 === 15 ? 'disabled' : 'enabled',
    remark: batch > 0 ? '替代批次，可与批次 1 互换使用' : undefined,
  }
})

const CUSTOMER_NAMES = [
  '杭州华腾机械有限公司',
  '苏州精密仪器厂',
  '宁波港口物流有限公司',
  '上海电气集团',
  '南京自动化研究所',
  '无锡传动技术有限公司',
  '合肥智能装备有限公司',
  '青岛重工集团',
  '武汉光电科技有限公司',
  '成都航空零部件厂',
  '常州机车车辆配件有限公司',
  '嘉兴金属制品有限公司',
]
const LEVELS: Customer['level'][] = ['strategic', 'important', 'general']
/** 信用占用比（含 3 个 >80% 的红色预警行） */
const USED_RATIOS = [0.32, 0.55, 0.86, 0.41, 0.92, 0.18, 0.67, 0.74, 0.29, 0.83, 0.5, 0.12]
const CONTACTS = ['王经理', '李经理', '张经理', '刘经理', '陈经理']

/** 22 条客户 */
export const MDM_CUSTOMERS: Customer[] = Array.from({ length: 22 }, (_, i) => {
  const base = CUSTOMER_NAMES[i % 12]
  const name = i < 12 ? base : `${base.slice(0, 4)}分公司${Math.ceil((i - 11) / 2)}`
  const creditLimit = 200000 + ((i * 7) % 10) * 200000
  return {
    code: `CUS-${String(i + 1).padStart(4, '0')}`,
    name,
    level: LEVELS[i % 3],
    creditLimit,
    creditUsed: Math.round(creditLimit * USED_RATIOS[i % 12]),
    contact: CONTACTS[i % 5],
    phone: `138${String(10000000 + i * 13579).slice(0, 8)}`,
    status: i === 20 ? 'disabled' : 'enabled',
  }
})

const SUPPLIER_NAMES = [
  '沙钢集团有限公司',
  '宝钢华东贸易',
  '西门子工业自动化（中国）',
  '三菱电机自动化',
  'NSK 轴承（苏州）',
  '上银科技',
  '三一重工配件',
  '徐工液压件',
  '欧姆龙自动化控制',
  '施耐德电气',
  'SKF 轴承贸易',
  '富士康精密件',
]
const SUP_CATS = [
  '原材料',
  '原材料',
  '电子件',
  '电子件',
  '电子件',
  '结构件',
  '结构件',
  '结构件',
  '电子件',
  '电子件',
  '电子件',
  '结构件',
]

/** 18 条供应商：14 已准入 + 3 待准入（呼应 SCM-102/AI-203）+ 1 已冻结 */
export const MDM_SUPPLIERS: Supplier[] = Array.from({ length: 18 }, (_, i) => {
  const status: Supplier['status'] =
    i >= 12 && i <= 14 ? 'pending' : i === 17 ? 'blocked' : 'approved'
  const rating = (3 + (i % 3)) as Supplier['rating']
  return {
    code: `SUP-${String(i + 1).padStart(4, '0')}`,
    name: i < 12 ? SUPPLIER_NAMES[i] : `区域贸易商 ${String.fromCharCode(65 + i - 12)}`,
    category: i < 12 ? SUP_CATS[i] : '辅料',
    rating,
    qualifications:
      status === 'pending'
        ? ['营业执照（已上传）']
        : ['营业执照', 'ISO9001 质量体系', ...(rating === 5 ? ['战略合作证明'] : [])],
    status,
  }
})
