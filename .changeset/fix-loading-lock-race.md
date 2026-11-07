---
'@lh-ui/react': patch
---

# loading 服务滚动锁竞态修复【P1】

两条锁死路径：① 同一 target 连续 `show()`：旧实例只 unmount 不还原 overflow/inert，新实例的原始值快照读到 `'hidden'`；② `show → close → 200ms 内再 show`：close 的还原延迟到退场动画结束才执行，新实例同样把残留的 `'hidden'` 当原始值快照，二次 close 后 body/target 永久 `overflow: hidden`。修正：锁（overflow/inert/position）在 close 时**同步还原**，退场动画只延迟 `root.unmount()`（提前 200ms 还原滚动无视觉影响）；`show` 的 existing 分支先 `restoreInstance` 再卸载。
