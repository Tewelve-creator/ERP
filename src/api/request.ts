/**
 * mock service 通用包装：Promise + 模拟网络延迟。
 * 基线约定（README 规则）：页面只依赖 src/api/* 的函数签名；
 * 未来替换为 axios 真实实现时，视图层零改动。
 */
import type { PageQuery } from '@/types/common'

export function mockRequest<T>(data: T | (() => T), delay = 300): Promise<T> {
  return new Promise((resolve, reject) => {
    setTimeout(() => {
      try {
        resolve(typeof data === 'function' ? (data as () => T)() : data)
      } catch (e) {
        reject(e)
      }
    }, delay)
  })
}

/** 通用分页切片：mock 列表查询共用 */
export function paginate<T>(rows: T[], page: number, size: number): { rows: T[]; total: number } {
  const start = (page - 1) * size
  return { rows: rows.slice(start, start + size), total: rows.length }
}

/** 通用关键词过滤（不区分大小写的 includes 匹配，匹配字段由 keyOf 给出） */
export function filterByKeyword<T>(rows: T[], keyword: string | undefined, keyOf: (row: T) => string): T[] {
  if (!keyword || !keyword.trim()) return rows
  const kw = keyword.trim().toLowerCase()
  return rows.filter((r) => keyOf(r).toLowerCase().includes(kw))
}

/** 通用排序切片：按 PageQuery 的 sortProp/sortOrder 就地排序（数字按值，其余按字符串比较） */
export function sortByQuery<T>(rows: T[], q: PageQuery): T[] {
  const sortProp = typeof q.sortProp === 'string' ? q.sortProp : ''
  const sortOrder = q.sortOrder as 'ascending' | 'descending' | null | undefined
  if (!sortProp || !sortOrder) return rows
  const dir = sortOrder === 'ascending' ? 1 : -1
  rows.sort((a, b) => {
    const av = (a as Record<string, unknown>)[sortProp]
    const bv = (b as Record<string, unknown>)[sortProp]
    if (typeof av === 'number' && typeof bv === 'number') return (av - bv) * dir
    return String(av).localeCompare(String(bv)) * dir
  })
  return rows
}
