export interface MenuGroup {
  key: string
  label: string
  icon: string
}

/**
 * 一级导航 13 项（计划任务 3 钉死；对应规格 §4.2 模块地图与 ARCH-001 服务划分）。
 * icon = Element Plus 图标组件名（全局注册，直接用字符串解析）。
 * 基线规则 #4：新模块在此加项 + 新增 router/modules 文件，禁止改 layout。
 */
export const MENU_GROUPS: MenuGroup[] = [
  { key: 'workbench', label: '工作台', icon: 'Odometer' },
  { key: 'finance', label: '财务', icon: 'Notebook' },
  { key: 'scm', label: '供应链', icon: 'Van' },
  { key: 'mfg', label: '生产制造', icon: 'SetUp' },
  { key: 'crm', label: 'CRM', icon: 'UserFilled' },
  { key: 'pm', label: '项目与费用', icon: 'Calendar' },
  { key: 'hrm', label: '人力资源', icon: 'Avatar' },
  { key: 'bi', label: 'BI 报表中心', icon: 'TrendCharts' },
  { key: 'ai', label: 'AI 智能体中心', icon: 'MagicStick' },
  { key: 'mdm', label: '主数据', icon: 'Coin' },
  { key: 'system', label: '系统设置', icon: 'Setting' },
  { key: 'portal', label: '开放平台', icon: 'Link' },
  { key: 'lowcode', label: '低代码', icon: 'Grid' },
]
