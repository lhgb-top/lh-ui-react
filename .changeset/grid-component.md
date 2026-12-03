---
'@lh-ui/react': minor
---

新增 LhRow / LhCol 栅格组件（导出 LhRow / LhCol / useLhRow / useLhCol / useLhBreakpoint 与相关类型），消费 @lh-ui/share/core/grid 纯函数，断点监听走 matchMedia 且卸载时全量摘除，与其他端的 grid 能力对齐。
