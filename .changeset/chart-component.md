---
'@lh-ui/react': minor
---

新增 Chart 统计图组件：柱状 / 折线 / 面积 / 饼 / 环五种类型，纯 SVG 渲染、零第三方依赖；引擎薄封装对接 `@lh-ui/share/core/chart`（几何 / 刻度 / 命中检测纯函数 + createChart 命令式渲染引擎），useEffect 管理生命周期（StrictMode 幂等：create → destroy → create 无残留），props 变化走 setOption、`onLegendChange` 转发引擎 legend-change 事件（回调经 ref 稳定化，父组件换回调身份不漏调），locale 文案（chart.empty / chart.loading）随 `useLhLocale` 响应式更新；支持 themeVars / sx；附英、繁、日、韩、西、阿、法、俄八语言文档镜像、demo 与单测。
