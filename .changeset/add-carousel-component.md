---
'@lh-ui/react': minor
---

新增 Carousel 轮播组件（新组件族批次 1）：items 数组分页（每元素一页）、触摸拖拽
（位移 / 速度双阈值翻页）、自动轮播（hover 与拖拽期间暂停，非 loop 到末页自停）、
dots 指示器（bottom / overlay）与桌面箭头；方向键 ←/→ 翻页。页序数学在
`@lh-ui/share/core/carousel`。【StrictMode 纪律】autoplay interval 挂 ref、挂载
effect 单跑、commit 同步镜像 ref（同批多 tick 防重复提交）。附带 demo + docs MDX +
八语言 i18n 镜像 + 侧边栏条目 + 样式注入。
