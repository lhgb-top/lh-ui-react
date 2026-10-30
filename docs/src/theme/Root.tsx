/**
 * 站点根包装（Docusaurus Root swizzle）
 *
 * 职责：
 * 1. 把 locale 初始化的模块副作用挂在应用最顶层，保证 demo 渲染前 lhlocale 已注册
 *    demo 文案并切到当前构建语言。
 * 2. 语言切换不入历史栈（2026-10-15）：localeDropdown 的语言链接是带 `pathname://`
 *    协议的原生 `<a>`（框架有意整页载入做 i18n 重引导），每点一种语言 push 一条历史，
 *    同一页面试 N 种语言就要 back N 次。这里在 document 捕获阶段拦截 navbar
 *    （桌面 `.navbar` / 移动 `.navbar-sidebar`）里**目标 locale 段与当前不同**的同源链接，
 *    改用 location.replace——同样整页载入，但不留历史条目，back 直达切换前的页面。
 *    其余行为原样透传。
 */
import { useEffect } from 'react'
import type { ReactNode } from 'react'
import useDocusaurusContext from '@docusaurus/useDocusaurusContext'

import '../locale/init'

function useLocaleReplaceNavigation() {
  const {
    siteConfig: { baseUrl },
    i18n: { currentLocale, defaultLocale, locales },
  } = useDocusaurusContext()

  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      const link = (e.target as HTMLElement | null)?.closest('a')
      if (!link) return
      if (!link.closest('.navbar, .navbar-sidebar')) return
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || link.target === '_blank') return
      let url: URL
      try {
        url = new URL(link.href, window.location.href)
      } catch {
        return
      }
      if (url.origin !== window.location.origin) return
      // 目标路径去掉 baseUrl 后的首段：命中 locale 短码就是目标语言，否则为默认语言
      const rest = url.pathname.startsWith(baseUrl) ? url.pathname.slice(baseUrl.length) : url.pathname
      const firstSegment = rest.split('/')[0]
      const targetLocale = locales.includes(firstSegment) ? firstSegment : defaultLocale
      if (targetLocale === currentLocale) return
      e.preventDefault()
      window.location.replace(url.href)
    }
    document.addEventListener('click', onClick, true)
    return () => document.removeEventListener('click', onClick, true)
  }, [baseUrl, currentLocale, defaultLocale, locales])
}

export default function Root({ children }: { children: ReactNode }): ReactNode {
  useLocaleReplaceNavigation()
  return children
}
