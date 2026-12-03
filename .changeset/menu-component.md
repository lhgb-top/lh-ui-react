---
'@lh-ui/react': minor
---

新增 Menu 导航菜单组件（`LhMenu` + `LhMenuItem` + `LhSubMenu` + `LhMenuItemGroup`，对齐 `@lh-ui/vue3` 的同名组件）：消费 `@lh-ui/share/core/menu` 纯逻辑（容器 / 叶子项 / 子菜单 / 分组类名、`toggleMenuOpen` 展开态切换、`moveMenuFocus` 焦点遍历、`getMenuItemAria` / `getSubMenuAria` 无障碍属性包）；`mode` 支持 horizontal（根节点 `role="menubar"`，子菜单悬停 / 点击经 useLhPopper 飞出，嵌套子菜单向右展开）与 vertical（子菜单内联展开，高度过渡复用 share 样式源的 `grid-template-rows: 0fr/1fr`，无 JS 测高）；`collapse` 折叠为图标条（子菜单改为飞出面板），`uniqueOpened` 手风琴单开（再次点击允许零开）；受控 / 非受控双模式——plus 的 `modelValue` v-model 映射为 `value` / `defaultValue` / `onSelect`，`openeds` v-model 映射为 `openeds` / `defaultOpeneds` / `onOpenedsChange`，`select` / `open` / `close` 事件对应 `onSelect` / `onOpen` / `onClose`（嵌套子菜单的 indexPath 逐级前置累计）；垂直模式根节点委托 ↑/↓ 跨边界焦点遍历（跳过禁用项与收起面板内项），叶子项 Enter / Space 激活，子菜单标题 Enter / Space / → 展开、← / Escape 收起；面板无障碍名取 share 语言包 `menu.submenuLabel`；plus 的 `#title` 插槽合并为 ReactNode 类型的 `title` prop，默认插槽合并为 `children`。附九语言文档与单测。
