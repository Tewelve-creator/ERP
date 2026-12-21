# 云ERP 前端基线说明（prototype v0.1）

> 本文件是整个 ERP 前端开发的**对齐标准**：任何新模块、新页面在本工程内生长时，必须遵守第 ⑤ 章基线五条规则，从第 ⑥ 章七种模式模板复制起步。

---

## ① 项目定位

本工程是《ERP-SaaS-需求规格说明书-2027》的**目标框架基准**：定死布局、导航、页面模式与主题 token，防止后续逐模块开发（含 AI 生成代码）时导航结构、页面样式、交互模式各自跑偏。

**原型即正式前端代码的 v0.1，不是一次性演示品。**

- 设计文档：[../docs/superpowers/specs/2026-12-19-erp-frontend-prototype-design.md](../docs/superpowers/specs/2026-12-19-erp-frontend-prototype-design.md)
- 实施计划：[../docs/superpowers/plans/2026-12-19-erp-frontend-prototype.md](../docs/superpowers/plans/2026-12-19-erp-frontend-prototype.md)
- 需求文档：`../ERP-SaaS-需求规格说明书-2027.md` 及 `../part-1.md` ~ `../part-5.md`

## ② 启动方式

```bash
npm install          # 安装依赖（registry 建议 npmmirror 镜像）
npm run dev          # 本地开发（Vite，默认 http://localhost:5173）
npm run build        # 生产构建（dist/）
npm run type-check   # vue-tsc --noEmit 类型检查
npm run lint         # eslint . --fix（含 Prettier 规则）
npm run preview      # 预览构建产物
```

三件套（`type-check` / `build` / `lint`）全绿是每次提交的门槛。

## ③ 技术栈清单

| 类别 | 选型 | 版本 | 说明 |
|---|---|---|---|
| 框架 | Vue 3 `<script setup>` + TypeScript | ^3.5 / ~5.9 | TS 类型约束本身是防跑偏手段 |
| 构建 | Vite | ^7.0 | `@` 别名 → `src/` |
| 状态 | Pinia | ^3.0 | setup-store 写法（user/tabs/theme） |
| 路由 | vue-router 4 | ^4.5 | 按模块拆分 `router/modules/`，meta 驱动菜单 |
| 组件库 | Element Plus + @element-plus/icons-vue | ^2.9 / ^2.3 | 唯一组件库与图标库，不混用 |
| 图表 | ECharts | ^5.6 | 统一经 `ChartPanel` 封装使用 |
| 日期 | dayjs | ^1.11 | EP 国际化依赖，显式声明 |
| 规范 | ESLint 9 + Prettier 3 + .editorconfig | — | flat config，风格统一 |
| 主题 | `src/styles/tokens.css`（`--erp-*`） | — | 浅色 + 深色两套 CSS 变量 |

## ④ 目录结构说明

```
prototype/
├─ README.md               ← 本文件《前端基线说明》
├─ index.html
├─ package.json / vite.config.ts / tsconfig*.json / eslint.config.js / .prettierrc / .editorconfig
└─ src/
   ├─ config.ts            ← 产品名等集中配置（改名只动这一处）
   ├─ main.ts / App.vue    ← 入口（EP 中文 locale、路由、Pinia 装配）
   ├─ api/                 ← service 接口层（现 mock 实现，未来换真实 API，见第 ⑧ 章）
   │   request.ts          ← mockRequest/paginate/filterByKeyword 通用包装
   │   doc-flow.ts         ← 单据状态机唯一实现 transitionDoc（纯函数）
   │   其余按模块一文件（finance/scm/mdm/ai/system/portal/crm/mfg/pm/bi/workbench/search/patterns）
   ├─ mock/                ← mock 数据（按模块一文件；页面禁止直接 import，经 api 层出口）
   ├─ types/               ← 跨模块通用类型（common/document/ai/dashboard/form/org）
   ├─ stores/              ← Pinia：user（角色/权限）、tabs（多页签）、theme（深浅色）
   ├─ styles/              ← tokens.css（--erp-* 设计 token）+ index.css 全局样式
   ├─ router/
   │   index.ts            ← createRouter + 登录/越权守卫 + 页签接线
   │   menu-groups.ts      ← MENU_GROUPS：13 项一级导航常量
   │   modules/            ← 按模块路由文件（13 个 + patterns 演示组）
   ├─ layouts/             ← MainLayout（侧边栏/顶栏/多页签/面包屑/全局搜索）
   ├─ components/          ← 七大模式通用组件（见第 ⑥ 章索引）
   └─ views/               ← 页面按模块分目录（workbench/finance/scm/mdm/ai/system/
                             portal/crm/mfg/pm/bi/hrm/lowcode/patterns/login/error）
```

## ⑤ 基线五条规则（防跑偏核心，逐字自设计文档 §9）

1. 新页面必须从七种模式模板复制起步（README 提供模式索引 + 示例页对照表）。
2. 颜色/字号/间距/圆角只允许引用 tokens，禁止裸写样式值。
3. 通用交互（列表筛选/批量/导入导出/单据状态条/时间轴/AI 建议卡）必须复用通用组件，禁止另起炉灶。
4. 新模块通过新增路由模块文件 + 菜单 meta 接入，禁止改动 layout。
5. 单据状态机术语与规格 §3.1 统一：草稿→待审→已审核→已过账→已关闭。

> 补充口径：「红冲」是已过账单据的附加标记（`reversed`），不是独立状态；禁止删除已过账凭证（FIN-003）。

## ⑥ 七模式索引表

| # | 模式 | 组件目录 | 演示页（活索引） | 真实示例页 |
|---|---|---|---|---|
| 1 | 列表页 | `components/list/`（FilterBar/DataTable/BatchBar/ImportDialog） | `/patterns/list` | `/finance/voucher`、`/finance/ar-ap`、`/scm/po`、`/scm/inventory`、`/mdm/material`、`/mdm/customer`、`/mdm/supplier`、`/crm/lead`、`/mfg/work-order`、`/pm/project`、`/system/tenant`、`/system/audit-log`、`/portal/events`、`/portal/webhooks`、`/ai/audit` |
| 2 | 单据页 | `components/doc/`（DocStatusBar/DocActions/DocTimeline/DetailTable） | `/patterns/doc` | `/finance/voucher/:id`、`/finance/receipt/new`、`/scm/po/:id`、`/scm/so/:id`、`/scm/delivery/:id`、`/scm/stocktake`、`/crm/quote/:id`、`/mfg/work-order/:id`、`/pm/expense/new` |
| 3 | AI 建议卡 | `components/ai/`（AiSuggestionCard/TracePanel/RejectDialog） | `/patterns/ai` | `/workbench`（建议流）、`/ai/suggestions`（建议工作台）、`/scm/replenish`（补货建议）、`/mfg/schedule`（排产建议） |
| 4 | 仪表盘/工作台 | `components/dashboard/`（StatCard/ChartPanel/TodoList） | `/patterns/dashboard` | `/workbench`（经营驾驶舱）、`/bi/dashboard`（BI 示例） |
| 5 | 报表页 | `components/report/`（ReportToolbar/ReportTable） | `/patterns/report` | `/finance/statements`（三大报表）、`/finance/aging`（账龄）、`/pm/project/:id/cost`（成本归集） |
| 6 | 表单/主数据维护页 | `components/form/`（GroupForm） | `/patterns/form` | `/mdm/material/:id`、`/mdm/customer/:id`、`/mdm/supplier/:id` |
| 7 | 配置页 | `components/config/`（OrgTree/PermMatrix） | `/patterns/config` | `/system/org`（组织树）、`/system/role-perm`（权限矩阵）、`/mfg/bom`（多版本 BOM） |

> 演示页 `/patterns/*` 是**活索引**：每种模式的交互边界（空态、只读、终态、拦截）在演示页均有可直接点击的样例。

## ⑦ 新模块接入指南（6 步）

以新增「质检模块 qms」为例：

1. **建 views 目录**：`src/views/qms/`，页面从第 ⑥ 章对应模式演示页复制起步。
2. **建 mock/api**：`src/mock/qms.ts`（静态数据）+ `src/api/qms.ts`（用 `request.ts` 的 `mockRequest/paginate/filterByKeyword` 包装为 Promise）；页面只 import `api/qms.ts`。
3. **加路由模块文件**：`src/router/modules/qms.ts` 导出 `qmsRoutes`（每条路由带 `meta: { title, menuKey: 'qms', hidden? }`），并在 `router/index.ts` 聚合处追加展开。
4. **MENU_GROUPS 加项**：`router/menu-groups.ts` 追加 `{ key: 'qms', label: '质检', icon: '<EP图标名>' }`。禁止改 layout（规则 4）。
5. **角色 menus 配置**：`mock/users.ts` 中给需要该模块的角色 `menus` 数组追加 `'qms'`（菜单可见性与越权守卫由 meta.menuKey 自动生效）。
6. **从模式演示页复制起步**：列表页拷 `/patterns/list`、单据页拷 `/patterns/doc`……只改数据源与列定义，交互骨架不动（规则 1/3）。

## ⑧ mock → 真实 API 替换说明

- 页面**只依赖 `src/api/*.ts` 的函数签名**（Promise + 入参/返回类型），不直接触 mock。
- 替换时仅改 `api/*.ts` 实现：把 `mockRequest(() => ..., delay)` 换成 axios/fetch 调用，**视图零改动**。
- `mockRequest` 的返回类型即未来接口的响应契约；`PageQuery/PageResult` 已按后端分页惯例设计（page/size/keyword + rows/total）。
- 登录/角色为演示级（`stores/user.ts` 内存态）：接入真实认证时替换 `login/switchRole/logout` 三个 action 的实现，守卫与菜单过滤逻辑不变。

## ⑨ 角色演示说明（10 角色 + readonly 规则）

登录页选择角色进入，侧边菜单按角色 `menus` 白名单过滤；越权直访 URL 被守卫拦截并重定向 `/workbench`（提示「当前角色无权访问该页面」）。顶栏可随时切换角色，即时生效。

| 角色 id | 名称 | 可见模块（menus） | 只读 |
|---|---|---|:---:|
| platform-admin | 平台管理员 | 工作台/系统设置/开放平台 | — |
| tenant-admin | 租户管理员 | 全部 13 模块 + 演示组 | — |
| finance | 财务经理 | 工作台/财务/主数据/AI/BI | — |
| purchase | 采购经理 | 工作台/供应链/主数据/AI | — |
| sales | 销售经理 | 工作台/CRM/供应链/主数据/AI | — |
| warehouse | 库管经理 | 工作台/供应链/主数据 | — |
| production | 生产计划员 | 工作台/生产/供应链/主数据 | — |
| project | 项目负责人 | 工作台/项目/财务/BI | — |
| analyst | 数据分析师 | 工作台/BI/财务 | ✅ |
| auditor | 审计员 | 工作台/财务/供应链/系统设置 | ✅ |

**readonly 规则**：只读角色（数据分析师/审计员）在所有页面写操作入口禁用并带「只读角色」tooltip——单据操作矩阵、AI 建议采纳/拒绝、智能体停用开关、租户状态转换、BOM 生效、报工、列导入等；浏览、筛选、回放、导出示意等只读动作不受限。

---

*版本：v0.1（tag `v0.1`）· 2026-12-19 · 维护约定：新增模式/规则先改本文件再改代码。*
