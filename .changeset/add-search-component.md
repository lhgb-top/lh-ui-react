---
'@lh-ui/react': minor
---

新增 `LhSearch` 搜索框组件（新组件族批次 1）：

- **形态**：input 的搜索语义壳（形状 + 搜索键 + 取消），防抖触发
  （窗口内多次输入合并为一次 `onChange`）、搜索键判定、类名与清除显隐
  全部消费 `@lh-ui/share/core/search` 纯逻辑
- **Props**：modelValue / placeholder / shape（round 默认、square）/
  clearable（默认 true）/ disabled / readonly / maxLength / cancelText /
  ariaLabel / sx / prefix（ReactNode，plus #prefix 映射）
- **Events**：onChange（防抖合并回写）/ onSearch（Enter 提交）/ onCancel /
  onClear / onFocus / onBlur
- StrictMode 纪律：防抖器挂 ref 跨 render 复用、卸载 cancel；modelValue
  外部变化经 effect 同步本地镜像；IME 组合态双取 synthetic + nativeEvent
- 九语言文档镜像 + 单测 14 例
