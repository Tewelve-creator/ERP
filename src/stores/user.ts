import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import { findRole, type RoleInfo } from '@/mock/users'
import { TENANT_DEMO_NAME } from '@/config'

export const useUserStore = defineStore('user', () => {
  const role = ref<RoleInfo | null>(null)
  const tenantName = ref(TENANT_DEMO_NAME)

  /** 只读角色（审计员/数据分析师）：所有写操作按钮必须禁用并提示「只读角色」 */
  const isReadonly = computed(() => role.value?.readonly ?? false)

  function login(roleId: string) {
    const found = findRole(roleId)
    if (!found) throw new Error(`未知角色: ${roleId}`)
    role.value = found
  }

  function logout() {
    role.value = null
  }

  function switchRole(roleId: string) {
    login(roleId)
  }

  return { role, tenantName, isReadonly, login, logout, switchRole }
})
