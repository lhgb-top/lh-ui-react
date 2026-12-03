---
'@lh-ui/react': minor
---

新增 `LhIndexBar` 索引栏组件（新组件族批次 1 收尾件，三件套）：

- **组件**：`LhIndexBar`（侧栏 + 内容滚动区）+ `LhIndexBarGroup`（锚点分组，
  prop `index`）+ `LhIndexBarItem`（普通条目，`disabled`）+ `LhIndexBarContext`
  + `useLhIndexBar` 胶水 hook
- **能力**：点击 / 触摸侧栏定位分组（scrollTo）、scroll-spy 激活联动、
  分组头吸顶（`stickyOffsetTop` 计入偏移）、激活索引高亮
  （`highlightColor` 经 Context 注入子件）、`itemSlot` 自定义渲染、
  触摸提示气泡
- scroll-spy 换算（`resolveActiveIndex`）与触摸换算（`hitIndexBar`）消费
  `@lh-ui/share/core/index-bar` 纯逻辑；手势态与回调挂 ref（StrictSafe）
- docs 页（docusaurus）+ 8 语言镜像 + demo（demo-messages 九语言）同步登记；
  单测 12 例（act() 包裹派发 + jsdom 桩 getBoundingClientRect 模拟布局）
