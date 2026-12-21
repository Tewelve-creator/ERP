/** 工作台/仪表盘 · 待办项（点击跳转 route） */
export interface TodoItem {
  id: string
  title: string
  route?: string
  dueAt?: string
}

/** 工作台/仪表盘 · 指标卡数据 */
export interface StatData {
  title: string
  value: string | number
  unit?: string
  /** 正 = 上涨（绿）、负 = 下跌（红） */
  trend?: number
  icon?: string
}
