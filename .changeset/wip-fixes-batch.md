---
'@lh-ui/react': patch
---

在途组件补量批次的收尾 bug 修复（58 个预存测试失败清零，803/803 全绿 + typecheck 全绿）：

**实现侧**
- upload：`addFiles` 的局部累加器在 `startUpload` 同步改 filesRef 镜像后仍用旧副本，并发上传时先加入文件的 `uploading` 状态被覆盖回 pending（进度条丢失）；每轮改为从镜像重读。另外触发器 `children` 改从 props 取（此前解构自 hook 返回值导致类型缺失）
- cascader：面板经 createPortal 挂 body，React 合成事件按组件树冒泡，点击面板项会触发根容器的 handleClick 重开面板（选中叶节点后面板不收起）——面板根加合成 stopPropagation。`separator` 默认值对齐 share core 的 `' / '`；搜索结果项的分隔符改用 hook 返回值（未传时渲染空字串）
- date-picker：`anchorDayIndex`/`dayTabIndex`/`gridFocusIndex` 与 `isDayDisabled` 的 TDZ 引用顺序整理；`defaultValue: props.defaultValue ?? null` 让仅传 value 的受控用法误报「混用警告」，改为显式 undefined
- calendar：非受控且无 defaultValue 时 `useControlled` 返回 undefined 导致网格渲染崩溃，兜底空数组
- slider：`onChange` 未接进 `useControlled`（拖拽提交不通知父组件）；table：`bodyRef`/`headerRef` 收窄为 `HTMLTableSectionElement` 并给 thead 补 `ref` 绑定（表头滚动同步此前取的是 null）；loading：`ActiveInstance` 类型补 `lock` 字段；timeline：`LhTimelineItemProps` 补 `children` 类型；grid：`LhRowAlign` 补 `'center'` 兼容别名（与 core `getGridRowClassNames` 运行时契约一致）
- time-picker / rate / input-number：清理未使用的解构与 import

**测试侧**
- date-picker spec 时间炸弹（写死历史月份的「今天格」、区间值 getByText 不匹配 DOM 结构）；anchor spec 补渲染锚点目标元素、`scrollIntoView` jsdom 补桩、`removeEventListener` spy 改挂 window（jsdom 特性）；descriptions/timeline/progress/upload/table 等断言对齐家族契约（sx 缩写 key、core level 0 起、单列场景的首列文本等）
