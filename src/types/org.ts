/** 组织架构树节点（TEN-101：集团→公司→事业部→部门） */
export interface OrgNodeData {
  id: string
  name: string
  type?: '集团' | '公司' | '事业部' | '部门'
  children?: OrgNodeData[]
}
