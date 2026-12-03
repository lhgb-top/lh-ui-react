---
'@lh-ui/react': minor
---

新增 `LhPullRefresh` 下拉刷新组件（新组件族批次 1）：

- **形态**：touch 手势状态机（pulling → loosing → loading → success），
  阻尼换算与顶判定全部消费 `@lh-ui/share/core/pull-refresh` 纯逻辑
- **Props**：modelValue / headHeight（默认 50）/ pullingText / loosingText /
  loadingText / successText / disabled / sx / children / headSlot
  （ReactNode，plus #head 映射）
- **Events**：onChange（刷新态回写）+ onRefresh（过阈值释放触发）；外部置
  modelValue=false 进入 success 提示（500ms）后自动复位
- StrictMode 纪律：手势态与回调挂 ref、distance 驱动渲染、success 定时器
  effect 内 cleanup；九语言文档镜像 + demo 文案包 + 单测 10 例
