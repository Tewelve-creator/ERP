<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()
const current = computed(() => route.meta.title ?? '')
</script>

<template>
  <el-breadcrumb separator="/" aria-label="面包屑">
    <el-breadcrumb-item :to="{ path: '/workbench' }">工作台</el-breadcrumb-item>
    <el-breadcrumb-item v-if="current && current !== '工作台'">{{ current }}</el-breadcrumb-item>
  </el-breadcrumb>
</template>
