import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { findRole, type RoleInfo } from '@/mock/users'
import { TENANT_DEMO_NAME } from '@/config'

/** 角色 session 持久化（审查重点 2：F5/深链刷新后恢复登录态，免二次登录） */
const ROLE_KEY = 'erp-role-id'

function loadRole(): RoleInfo | null {
  const id = localStorage.getItem(ROLE_KEY)
  return id ? findRole(id) ?? null : null
}

export const useUserStore = defineStore('user', () => {
  const role = ref<RoleInfo | null>(loadRole())
  const tenantName = ref(TENANT_DEMO_NAME)

  /** 只读角色（审计员/数据分析师）：所有写操作按钮必须禁用并提示「只读角色」 */
  const isReadonly = computed(() => role.value?.readonly ?? false)

  function login(roleId: string) {
    const found = findRole(roleId)
    if (!found) throw new Error(`未知角色: ${roleId}`)
    role.value = found
    localStorage.setItem(ROLE_KEY, found.id)
  }

  function logout() {
    role.value = null
    localStorage.removeItem(ROLE_KEY)
  }

  function switchRole(roleId: string) {
    login(roleId)
  }

  return { role, tenantName, isReadonly, login, logout, switchRole }
})
