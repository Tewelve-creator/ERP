import { filterByKeyword, mockRequest, paginate } from './request'
import { EVENT_CATALOG, PORTAL_APPS, PORTAL_WEBHOOKS } from '@/mock/portal'
import type { PageQuery, PageResult } from '@/types/common'

/** 开放平台应用（TEN-201：secret 默认掩码，明文需 reveal 二次确认） */
export interface PortalApp {
  id: string
  appId: string
  name: string
  description: string
  scopes: string[]
  secret: string
  createdAt: string
}

/** 事件目录条目（TEN-202） */
export interface EventCatalogItem {
  id: string
  event: string
  name: string
  trigger: string
  payload: string
}

/** Webhook 投递记录（TEN-203：success/retrying/dead，死信可重放） */
export interface WebhookDelivery {
  id: string
  event: string
  target: string
  status: 'success' | 'retrying' | 'dead'
  attempts: number
  lastError?: string
}

function maskSecret(secret: string): string {
  return `${secret.slice(0, 8)}****`
}

/** 应用列表（secret 一律掩码出口，如 'sk_live_****'） */
export function getApps(): Promise<PortalApp[]> {
  return mockRequest(
    () => structuredClone(PORTAL_APPS).map((a) => ({ ...a, secret: maskSecret(a.secret) })),
    250,
  )
}

/** 明文 Secret（TEN-201：调用前视图层必须完成二次确认；真实实现会写审计日志） */
export function revealAppSecret(id: string): Promise<string> {
  return mockRequest(() => {
    const a = PORTAL_APPS.find((x) => x.id === id)
    if (!a) throw new Error(`应用不存在: ${id}`)
    return a.secret
  }, 300)
}

export function getEventCatalog(): Promise<EventCatalogItem[]> {
  return mockRequest(() => structuredClone(EVENT_CATALOG), 250)
}

export function getWebhooks(q: PageQuery): Promise<PageResult<WebhookDelivery>> {
  return mockRequest(() => {
    let rows = filterByKeyword(PORTAL_WEBHOOKS, q.keyword as string | undefined, (w) =>
      `${w.event} ${w.target}`.toLowerCase(),
    )
    if (typeof q.status === 'string' && q.status) rows = rows.filter((w) => w.status === q.status)
    return paginate(structuredClone(rows), q.page, q.size)
  }, 250)
}

/** 死信重放（TEN-203：dead → retrying，attempts+1） */
export function replayWebhook(id: string): Promise<WebhookDelivery> {
  return mockRequest(() => {
    const w = PORTAL_WEBHOOKS.find((x) => x.id === id)
    if (!w) throw new Error(`投递记录不存在: ${id}`)
    if (w.status !== 'dead') throw new Error('仅死信（dead）状态可人工重放')
    w.status = 'retrying'
    w.attempts += 1
    return structuredClone(w)
  }, 300)
}
