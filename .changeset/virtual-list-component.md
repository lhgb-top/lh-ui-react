---
'@lh-ui/react': minor
---

新增 VirtualList 虚拟列表组件：只渲染可视窗口切片（phantom 撑出全量高度 + window 平移定位，DOM 结构与 plus 同构），支持定高（共享内核 computeRange）与动态高度（itemSize 预计算偏移 + 二分查找）两种模式；plus 的 `#default` 作用域插槽（`{ item, index }`）对应 `renderItem` 渲染函数；消费 `@lh-ui/share/core/virtual-list` 纯逻辑，API 与 `@lh-ui/vue3` 的 `LhVirtualList` 同名同义；附九语言文档与单测。
