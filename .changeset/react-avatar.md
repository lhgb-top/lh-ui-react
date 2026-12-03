---
'@lh-ui/react': minor
---

# 新增 Avatar 头像组件

对齐 lh-ui-plus 的 `LhAvatar`，补齐 React 端头像组件：

- 四件套 `src/components/avatar/`（Avatar / use-avatar / types / index），消费
  `@lh-ui/share` 的 `getAvatarClassNames` / `getAvatarText` / `isImageSource` 纯函数，
  props 与 plus 同名同义（`src` / `alt` / `icon` / `text` / `shape` / `size` / `fit` / `sx`）
- React 无插槽：plus 的 `#icon` 与 `icon` prop 合并为一个 ReactNode prop
  （字符串按内置 LhIcon 图标名解析），`#default` 兜底插槽映射为 `children`
- 回退顺序与 plus 一致：图片 → 图标 → 文字首字 → 自定义兜底；图片加载失败触发
  `onError` 并走回退（src 变化时重置失败标记）
- 文档站补齐：demo（`docs/demos/avatar/basic.tsx`，文案走 `docs.avatar.*` 九语言包）、
  九份 mdx（根中文 + en/zh-TW/ja/ko/es/fr/ar/ru 译本）、侧边栏「基础组件」组
  （badge 之后）
- 单测 `tests/components/avatar.spec.tsx`：类名/默认值/回退顺序/onError/无障碍属性
