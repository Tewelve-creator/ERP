import js from '@eslint/js'
import tseslint from 'typescript-eslint'
import pluginVue from 'eslint-plugin-vue'
import prettierSkip from '@vue/eslint-config-prettier/skip-formatting'

export default tseslint.config(
  { ignores: ['dist/**', 'node_modules/**'] },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  ...pluginVue.configs['flat/recommended'],
  prettierSkip,
  {
    files: ['**/*.vue'],
    languageOptions: { parserOptions: { parser: tseslint.parser } },
    // <script lang="ts"> 由 vue-tsc 全量类型检查兜底；
    // no-undef 对 .vue 内浏览器全局（localStorage/document 等）误报，按 typescript-eslint 官方建议关闭
    rules: { 'no-undef': 'off' },
  },
  { rules: { 'vue/multi-word-component-names': 'off' } },
)
