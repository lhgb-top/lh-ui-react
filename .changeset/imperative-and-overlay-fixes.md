---
'@lh-ui/react': patch
---

# 命令式服务健壮性 + 弹层族修复批次

## message / notification 定时器整体重建【P1】
timer effect 此前依赖 `[items]`：每入队 / 移除 / 退场一条都 `clearTimeout` **全部**已有定时器再重排，持续消息流下旧消息的倒计时被反复重置、永不自动消失。改为 **per-record 定时器表**（`timersRef`）：入队各启各的，移除 / 清空 / 卸载时清理对应 timer；对齐 Vue 两端「每条 record 各设一个定时器」的口径。补回归测试：连续入队不重置既有倒计时。

## destroyAll 不触发 onClose【P1】
`dispatch({type:'clear'})` 后紧接着同步 `unmountHost`，`setItems` 的更新函数随 `root.unmount` 被丢弃、onClose 永不执行。队列与定时器改用同步 ref 镜像（listener 由 dispatchAction 同步调用）：clear 分支同步遍历触发 onClose 再卸载。补 destroyAll onClose 回归测试。

## 滚动锁引用计数
Dialog / Drawer / Loading 改用 share 新模块 `lockScrollTarget` / `unlockScrollTarget`（body 锁单源，多弹层叠加互不覆盖）；loading 的 close→show 竞态同步解（锁同步还原、existing 分支先还原旧锁）。

## select / cascader 清除按钮文案统一
`t('select.clear', ...)` 的 fallback 由「清除选择」统一为「清空」（与 share 语言包值一致）。

## time-picker 回显未提交态【P1】
`formatDisplay` 改为对绑定值 `extractTime` 后格式化（范围外小时按 hourRange 收敛）；`open()` 补 `syncColumnsFromModel` 打开即重置内部列（与 plus / vue2 同款修复）。
