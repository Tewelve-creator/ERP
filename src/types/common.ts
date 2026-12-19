/** 通用分页查询入参（所有列表 api 复用） */
export interface PageQuery {
  page: number
  size: number
  keyword?: string
  [k: string]: unknown
}

/** 通用分页结果 */
export interface PageResult<T> {
  rows: T[]
  total: number
}

/** 字典项（下拉/按钮组等通用键值对） */
export interface DictItem {
  label: string
  value: string | number
}

/** 列定义（DataTable / ReportTable 共用） */
export interface ColumnDef {
  prop: string
  label: string
  width?: number
  fixed?: 'left' | 'right'
  sortable?: boolean
  defaultHidden?: boolean
}

/** 筛选字段定义（FilterBar） */
export interface FilterField {
  prop: string
  label: string
  type: 'input' | 'select' | 'daterange'
  options?: DictItem[]
}
