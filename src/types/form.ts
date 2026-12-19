import type { DictItem } from './common'

/** 表单页模式 · 字段定义（GroupForm） */
export interface FormField {
  prop: string
  label: string
  type: 'input' | 'number' | 'select' | 'date' | 'textarea'
  required?: boolean
  options?: DictItem[]
  /** el-col 24 栅格跨度，默认 12 */
  span?: number
  /** 问号气泡提示（编码规则等，UX-006 字段说明） */
  tip?: string
}

/** 表单页模式 · 分组 */
export interface FormGroup {
  title: string
  fields: FormField[]
}
