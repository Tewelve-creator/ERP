import type { EventCatalogItem, PortalApp, WebhookDelivery } from '@/api/portal'

/** 开放平台应用（TEN-201：secret 仅掩码出口，明文查看需二次确认并留审计） */
export const PORTAL_APPS: PortalApp[] = [
  {
    id: 'pa-001',
    appId: 'app_dingtalk_sync',
    name: '钉钉待办同步',
    description: '将审批待办、单据提醒同步至钉钉工作通知；回调走 Webhook 订阅。',
    scopes: ['todo:write', 'user:read', 'doc:read'],
    secret: 'demo-app-9fKd2LmQxR7vTn4WbZc1YhJs',
    createdAt: '2026-08-12',
  },
  {
    id: 'pa-002',
    appId: 'app_wecom_notify',
    name: '企业微信预警通知',
    description: '库存预警、信用超限、三单匹配拦截等 AI 建议实时推送企业微信群机器人。',
    scopes: ['alert:write', 'suggestion:read'],
    secret: 'demo-app-Pq3xVm8NcR1tYu6HkLd0WaSf',
    createdAt: '2026-09-03',
  },
  {
    id: 'pa-003',
    appId: 'app_bi_export',
    name: 'BI 定时导出服务',
    description: '每日 06:00 拉取经营驾驶舱指标与三大报表，导出至租户自有数据仓库。',
    scopes: ['report:read', 'dashboard:read'],
    secret: 'demo-app-Zt7bQe4WmNx2KcVr8LpYdHgu',
    createdAt: '2026-10-21',
  },
]

/** 事件目录（TEN-202：事件名 + 触发时机 + payload 摘要） */
export const EVENT_CATALOG: EventCatalogItem[] = [
  { id: 'ev-001', event: 'voucher.posted', name: '凭证过账', trigger: '总账凭证状态流转为「已过账」后触发', payload: '{ voucherId, no, date, debitTotal, operator }' },
  { id: 'ev-002', event: 'voucher.reversed', name: '凭证红冲', trigger: '已过账凭证执行红冲（保留原凭证关联）后触发', payload: '{ voucherId, no, reversedByNo, operator }' },
  { id: 'ev-003', event: 'po.approved', name: '采购订单审批通过', trigger: '采购订单状态流转为「已审核」后触发', payload: '{ poId, no, supplierCode, amount, approver }' },
  { id: 'ev-004', event: 'po.match-blocked', name: '三单匹配拦截', trigger: '发票三单匹配差异超出 ±0.5% 容差被拦截时触发', payload: '{ poId, invoiceNo, diffAmount, tolerance }' },
  { id: 'ev-005', event: 'so.created', name: '销售订单创建', trigger: '销售订单草稿创建（含 AI 建议采纳生成）后触发', payload: '{ soId, no, customerCode, amount, source }' },
  { id: 'ev-006', event: 'delivery.posted', name: '发货单过账', trigger: '发货单过账、库存四维量扣减完成后触发', payload: '{ deliveryId, no, soNo, warehouse, lines[] }' },
  { id: 'ev-007', event: 'stocktake.posted', name: '盘点单过账', trigger: '盘点单过账并生成盘盈盘亏调整凭证后触发', payload: '{ stocktakeId, no, warehouse, diffs[], voucherId }' },
  { id: 'ev-008', event: 'inventory.below-safety', name: '库存低于安全线', trigger: '库存扫描发现可用量低于安全库存时触发', payload: '{ materialCode, warehouse, qtyAvailable, safetyStock }' },
  { id: 'ev-009', event: 'suggestion.adopted', name: 'AI 建议采纳', trigger: '建议被采纳（资金类含人工双人确认结果）后触发', payload: '{ suggestionId, agentId, fundRelated, confirmedBy }' },
  { id: 'ev-010', event: 'payment.reconciled', name: '收款核销完成', trigger: '收款单核销应收发票成功后触发', payload: '{ receiptId, arIds[], amount, operator }' },
  { id: 'ev-011', event: 'tenant.suspended', name: '租户停用', trigger: '平台管理员停用租户时触发（仅平台级订阅可见）', payload: '{ tenantId, reason, operator }' },
]

/** Webhook 投递记录（TEN-203：失败指数退避重试，死信可人工重放） */
export const PORTAL_WEBHOOKS: WebhookDelivery[] = [
  { id: 'wh-001', event: 'voucher.posted', target: 'https://oapi.dingtalk.com/robot/erp-voucher', status: 'success', attempts: 1 },
  { id: 'wh-002', event: 'inventory.below-safety', target: 'https://qyapi.weixin.qq.com/cgi-bin/webhook/erp-alert', status: 'success', attempts: 1 },
  { id: 'wh-003', event: 'po.match-blocked', target: 'https://oapi.dingtalk.com/robot/erp-scm', status: 'retrying', attempts: 2, lastError: 'HTTP 502 Bad Gateway（第 2 次重试排队中，指数退避 4min）' },
  { id: 'wh-004', event: 'suggestion.adopted', target: 'https://bi.huateng-demo.com/hooks/erp-adopt', status: 'dead', attempts: 5, lastError: 'HTTP 504 Gateway Timeout（连续 5 次失败，转入死信队列）' },
  { id: 'wh-005', event: 'payment.reconciled', target: 'https://fin-bridge.internal.example.com/erp/reconcile', status: 'success', attempts: 1 },
  { id: 'wh-006', event: 'stocktake.posted', target: 'https://bi.huateng-demo.com/hooks/erp-stocktake', status: 'dead', attempts: 5, lastError: 'TLS 握手失败：证书过期（连续 5 次失败，转入死信队列）' },
  { id: 'wh-007', event: 'so.created', target: 'https://qyapi.weixin.qq.com/cgi-bin/webhook/erp-sales', status: 'success', attempts: 1 },
]
