---
'@lh-ui/react': minor
---

# 新增 Layout 布局组件族

对齐 lh-ui-plus 的 `LhLayout` 系，补齐 React 端页面级骨架组件：

- 五件套 `LhLayout` / `LhLayoutHeader` / `LhLayoutAside` / `LhLayoutMain` / `LhLayoutFooter`，
  全部使用语义标签（`section` / `header` / `aside` / `main` / `footer`），landmark role
  由标签天然获得，类名 BEM 同 plus（`lh-layout` / `lh-layout-header` …）
- 方向推断与 plus 同构：`direction` 显式控制（默认 `horizontal`），后代出现 `LhLayoutAside`
  时经 Context 登记自动切换为 `--vertical`（挂载即登记、卸载即注销），嵌套 Layout 只响应
  最近父级；share 暂无 core/layout 纯函数模块，推断逻辑在本库 `use-layout.ts` 内与 plus
  的 index.vue 保持一致，sx 求值仍复用 `@lh-ui/share/core/shared` 的 `sxToStyle`
- props 与 plus 同名同义：Layout 收 `direction` / `sx`，Aside 收 `width`（数字转 px、
  字符串原样透传）/ `ariaLabel` / `sx`，Header / Main / Footer 共用 `sx`
- 文档站补齐：demo（`docs/demos/layout/basic.tsx`，文案走 `docs.layout.*` 九语言包）、
  九份 mdx（根中文 + en/zh-TW/ja/ko/es/fr/ar/ru 译本，样式
  `import '@lh-ui/react/style/layout'`）、侧边栏「基础组件」组（grid 之后）
- 单测 `tests/components/layout.spec.tsx`：语义标签 / 方向类名 / Aside 登记与注销 /
  嵌套就近响应 / width 与 ariaLabel / sx 透传
