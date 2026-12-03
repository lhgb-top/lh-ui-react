---
'@lh-ui/react': patch
---

share 0.5.0 发版跟进：`@lh-ui/share` 依赖范围 `^0.4.0` → `^0.5.0`（share 0.5.0 含 input labelPosition core、link/text/autocomplete/mentions core、RTL 逻辑属性等新能力；0.x 的 caret 锁 minor，旧范围不覆盖）。回归：typecheck + 全量 849 测试全绿，本地联动走 alias 源码不受影响。
