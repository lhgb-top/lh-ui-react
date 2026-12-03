---
'@lh-ui/react': minor
---

# 新增 ColorPicker / InputTag / Result 三组件（react 追平 plus 全量）

- **ColorPicker 颜色选择器**：HSV 面板（饱和度/明度板 + 色相/透明度滑杆）+ hex/rgb 输入 +
  预设色板 + clearable；转换/解析/格式化全走 `@lh-ui/share/core/color-picker`。
  面板经 createPortal 挂 body、useLhPopper 定位（翻转/夹回），拖拽走「算 next →
  落 ref → setState → 上抛」防 stale state；APG slider 键盘（方向键步进、Shift 大步长）；
  **面板内 keydown 显式 stopPropagation**——React Portal 事件沿 React 树冒泡，否则
  面板内 Enter 会冒到触发器误关面板（Vue Teleport 无此问题，React 特化差异已注释登记）
- **InputTag 标签输入**：Enter/space/comma 触发提交、Backspace 空输入删末位、失焦兜底提交；
  插入/删除逻辑全在 core（不可变更新）；useControlled 双绑 + onAdd/onRemove 独立事件；
  ref 句柄 focus()/commit()
- **Result 结果页**：四状态（success/warning/info/error，非法值 core 兜底 info）+ 自定义
  图标（空串=不要图标）+ ReactNode 化的 title/subTitle/extra（对应 plus 三插槽）；role="status"
- 文档：3 份 MDX + demo + sidebars 条目 + custom.scss @use + 八语言 i18n 镜像；
  demo 文案键（docs.result/inputTag/colorPicker.*）已同步九份 demo-messages 语言包
