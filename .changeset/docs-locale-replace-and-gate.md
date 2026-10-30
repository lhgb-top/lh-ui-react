---
'@lh-ui/react': patch
---

文档站语言切换体验改进：

- 切换语言由整页 `<a target="_self">` 跳转（push）改为拦截后 `location.replace()`：语言切换被视为「同一页换语言」而非新页面，浏览器回退不再逐语言回退堆积历史条目，back 直达切换前页面。拦截器挂在 swizzle 的 `Root.tsx` 上，限定在 `.navbar` / `.navbar-sidebar` 内的同源链接且目标 URL 首段（去 baseUrl）与当前 locale 不同时才替换；修饰键（ctrl/meta/shift/alt）与 `target="_blank"` 不拦截，保留原行为。
- `i18n.locales` 加内容门禁：目标语言内容目录 `i18n/<locale>/docusaurus-plugin-content-docs/current/` 尚不存在时不注册该语言（切换器不展示空内容语言，避免点击后整站回退中文），目录出现后守卫自动失效，无需手工撤销。默认语言 zh-CN 始终保留。
