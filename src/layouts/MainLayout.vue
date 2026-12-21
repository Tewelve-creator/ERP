<script setup lang="ts">
import { ref } from 'vue'
import SidebarMenu from './components/SidebarMenu.vue'
import TopBar from './components/TopBar.vue'
import TabsBar from './components/TabsBar.vue'
import BreadcrumbBar from './components/BreadcrumbBar.vue'

const collapsed = ref(false)
</script>

<template>
  <el-container class="layout">
    <el-header class="header" height="var(--erp-header-height)">
      <TopBar :collapsed="collapsed" @toggle-collapse="collapsed = !collapsed" />
    </el-header>
    <el-container class="body">
      <el-aside
        class="aside"
        :width="collapsed ? 'var(--erp-sidebar-collapsed-width)' : 'var(--erp-sidebar-width)'"
      >
        <SidebarMenu :collapsed="collapsed" />
      </el-aside>
      <el-main class="main">
        <TabsBar />
        <BreadcrumbBar />
        <section class="content">
          <router-view />
        </section>
      </el-main>
    </el-container>
  </el-container>
</template>

<style scoped>
.layout {
  min-height: 100vh;
}

.header {
  padding: 0;
  background: var(--erp-bg-card);
  border-bottom: 1px solid var(--erp-border-color);
}

.body {
  align-items: stretch;
}

.aside {
  background: var(--erp-bg-card);
  border-right: 1px solid var(--erp-border-color);
  transition: width 0.2s;
  overflow-x: hidden;
}

.main {
  display: flex;
  flex-direction: column;
  gap: var(--erp-space-sm);
  padding: var(--erp-space-md);
  background: var(--erp-bg-page);
}

.content {
  flex: 1;
}
</style>
