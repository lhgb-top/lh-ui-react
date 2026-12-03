---
'@lh-ui/react': minor
---

新增 `LhList` 滚动列表组件（新组件族批次 1）：

- **形态**：触底自动加载（分页流式），触底判定（scrollTop + clientHeight ≥
  scrollHeight - offset）与状态机（idle → loading → finished / error）消费
  `@lh-ui/share/core/list` 纯逻辑；最近可滚动祖先自动探测（回退 window），
  rAF 每帧一检防抖
- **Slots**：plus 的 `#loading` / `#finished` / `#error` / `#empty` 具名插槽
  对应 `loadingSlot` / `finishedSlot` / `errorSlot` / `emptySlot` ReactNode
  props（布尔 props 加 Slot 后缀避免命名冲突）
- **事件**：`onLoad`（触底）+ `onErrorChange`（error 态重试点按回写清零）
- loading 指示复用 Spinner；aria-busy 无障碍；九语言文档镜像 + 单测
