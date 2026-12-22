import { filterByKeyword, mockRequest, paginate, sortByQuery } from './request'
import { MDM_CUSTOMERS, MDM_MATERIALS, MDM_SUPPLIERS } from '@/mock/mdm'
import type { PageQuery, PageResult } from '@/types/common'

/** 物料（编码规则：MAT-大类 2 位-流水 4 位） */
export interface Material {
  code: string
  name: string
  spec: string
  unit: string
  category: string
  safetyStock: number
  status: 'enabled' | 'disabled'
  remark?: string
}

/** 客户（信用占用 >80% 列表红色预警；联动 FIN-105/SCM-203） */
export interface Customer {
  code: string
  name: string
  level: 'strategic' | 'important' | 'general'
  creditLimit: number
  creditUsed: number
  contact: string
  phone: string
  status: 'enabled' | 'disabled'
}

/** 供应商（pending = 待准入，呼应 SCM-102 与 AI-203 供应商准入审核智能体） */
export interface Supplier {
  code: string
  name: string
  category: string
  rating: 1 | 2 | 3 | 4 | 5
  qualifications: string[]
  status: 'pending' | 'approved' | 'blocked'
}

export function getMaterials(q: PageQuery): Promise<PageResult<Material>> {
  return mockRequest(() => {
    let rows = filterByKeyword(MDM_MATERIALS, q.keyword as string | undefined, (m) =>
      `${m.code} ${m.name} ${m.spec}`.toLowerCase(),
    )
    if (typeof q.category === 'string' && q.category) rows = rows.filter((m) => m.category === q.category)
    if (typeof q.status === 'string' && q.status) rows = rows.filter((m) => m.status === q.status)
    return paginate(sortByQuery(rows, q), q.page, q.size)
  }, 250)
}

export function getMaterialDetail(code: string): Promise<Material | undefined> {
  return mockRequest(
    () => MDM_MATERIALS.find((m) => m.code === code) && { ...MDM_MATERIALS.find((m) => m.code === code)! },
    200,
  )
}

export function getCustomers(q: PageQuery): Promise<PageResult<Customer>> {
  return mockRequest(() => {
    let rows = filterByKeyword(MDM_CUSTOMERS, q.keyword as string | undefined, (c) =>
      `${c.code} ${c.name}`.toLowerCase(),
    )
    if (typeof q.level === 'string' && q.level) rows = rows.filter((c) => c.level === q.level)
    if (typeof q.status === 'string' && q.status) rows = rows.filter((c) => c.status === q.status)
    return paginate(sortByQuery(rows, q), q.page, q.size)
  }, 250)
}

export function getCustomerDetail(code: string): Promise<Customer | undefined> {
  return mockRequest(() => {
    const found = MDM_CUSTOMERS.find((c) => c.code === code)
    return found ? { ...found } : undefined
  }, 200)
}

export function getSuppliers(q: PageQuery): Promise<PageResult<Supplier>> {
  return mockRequest(() => {
    let rows = filterByKeyword(MDM_SUPPLIERS, q.keyword as string | undefined, (s) =>
      `${s.code} ${s.name}`.toLowerCase(),
    )
    if (typeof q.category === 'string' && q.category) rows = rows.filter((s) => s.category === q.category)
    if (typeof q.status === 'string' && q.status) rows = rows.filter((s) => s.status === q.status)
    return paginate(rows, q.page, q.size)
  }, 250)
}

export function getSupplierDetail(code: string): Promise<Supplier | undefined> {
  return mockRequest(() => {
    const found = MDM_SUPPLIERS.find((s) => s.code === code)
    return found ? { ...found, qualifications: [...found.qualifications] } : undefined
  }, 200)
}
