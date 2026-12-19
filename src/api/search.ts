import { mockRequest } from './request'
import { searchHits } from '@/mock/search'

/** 全局搜索命中项（UX-004：单据号、客户、物料、供应商跨模块统一入口） */
export interface SearchHit {
  type: 'doc' | 'customer' | 'supplier' | 'material'
  label: string
  sub?: string
  /** 点击跳转的路由；空串 = 无匹配哨兵（仅组件层使用，不可跳转） */
  route: string
}

export function searchAll(keyword: string): Promise<SearchHit[]> {
  return mockRequest(() => searchHits(keyword), 150)
}
