---
'@lh-ui/react': minor
---

新增 Countdown 倒计时组件（新组件族批次 3 打样）：墙钟差值驱动（后台切换不漂移），
受控直显（value，不自驱动）与非受控自走（time + autoStart）双模式；格式化令牌
`DD/HH/mm/ss/S`；ref 句柄 start/pause/reset；纯逻辑在 `@lh-ui/share/core/countdown`。
【StrictMode 纪律】ticker interval 挂 ref、effect 建立与 cleanup 完整摘除；
附带 demo + docs MDX + 八语言 i18n 镜像 + 侧边栏条目 + 样式注入。
