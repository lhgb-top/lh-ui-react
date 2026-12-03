---
'@lh-ui/react': minor
---

新增 `LhFloatingPanel` 悬浮面板组件（新组件族批次 3）：fixed 底部面板，锚点
`anchors`（数值 px 或 `'百分比'` 字符串，默认 `[60, '40%']`）经
`normalizeAnchors` 按视口高度换算并升序去重；档位 `modelValue` 受控
（未传时内部态从 0 起步，越界值钳制到锚点区间），`onIndexChange(index)` 仅在
档位真正变化时触发（对齐各端 change 事件），`onHeightChange(height)` 回报每次
高度（拖拽跟手值 + 松手吸附终值）。拖拽：头部（或 `contentDraggable` 默认
开启时的内容区）pointerdown 记录基准，document 监听 move 期间走
`computeDragHeight` 钳制跟手（根类叠加 `--dragging` 关闭高度过渡），松手经
`resolveSnapIndex` 吸附最近锚点并提交档位。props：`contentDraggable`（true）、
`safeAreaInsetBottom`（true，加 `--safe-area` 安全区留白）、`disabled`（加
`--disabled` 拦截指针，非主键不起拖）、`renderHeader`（对齐 header slot，未传
渲染默认 `__handle` 把手条）、`label` 无障碍名称、`sx`。锚点换算 / 钳制 / 吸附
全部消费 `@lh-ui/share/core/floating-panel` 纯函数，视口 resize 时百分比锚点
重新换算；样式来自 share 唯一样式源（`lh-floating-panel` / `__header` /
`__handle` / `__content` / `--safe-area` / `--content-draggable` / `--dragging`
/ `--disabled`）。【StrictMode 纪律】拖拽基准挂 ref（事件回调免闭包 stale），
档位走 `useControlled`（受控优先，混用 defaultValue 告警同款守卫），视口高度
与 document 指针监听 effect 成对挂摘。无障碍：`role="region"` + `aria-label`
走 `getFloatingPanelAria`（`label` 覆盖「悬浮面板 第 i / N 档」兜底）。含 19 项
组件测试 + demo + docs 主页 + 八语言 i18n 镜像 + 侧边栏条目 + 样式注入 +
registry 登记。
