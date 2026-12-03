---
'@lh-ui/react': minor
---

新增 Image 图片组件：消费 `@lh-ui/share/core/image` 纯逻辑（类名计算、预览列表规范化、缩放 / 旋转 / 切图算法、预览器 aria 包），`src` / `alt` / `fit` / `preview` / `previewSrcList` / `lazy` / `sx` 与 `@lh-ui/vue3` 的 `LhImage` 同名同义；`img` 事件透传 `onLoad` / `onError`，失败占位（`error` prop，对应 plus 的 `#error` 插槽）在 `src` 变化时自动重置（plus 无此重置，与 avatar 纪律对齐）；懒加载走原生 `loading="lazy"` + `decoding="async"`；全屏预览器 `LhImageViewer` 独立导出，`createPortal` 到 body（对应 plus 的 teleport），渲染即打开、Esc 关闭、方向键切图、焦点圈 + 全命名工具按钮；附九语言文档与单测。
