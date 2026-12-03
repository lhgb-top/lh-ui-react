/**
 * 文档站 locale 初始化（模块级副作用）
 *
 * 做两件事：
 * 1. 把 demo 文案包（docs.* 命名空间）深合并进 share 的内置语言包——
 *    lhlocale.add 只登记用户包、不覆盖内置键，组件内部文案仍走 share。
 * 2. 把 share 的全局 locale 切到当前构建语言。
 *
 * 为什么在模块级而不是 render/effect 里切换：Docusaurus 按.locale 分别
 * SSR，构建期由 DefinePlugin 把当前 locale 烧进本模块（__LH_DOCS_LOCALE__），
 * 模块级执行保证 SSR 期就是正确语言；render 期写 store 会触发
 * useSyncExternalStore 的重渲染，effect 期写则英文站首屏先闪中文。
 *
 * 本模块由 src/theme/Root.tsx 顶层 import，其副作用先于任何页面/demo 执行。
 */
import { lhlocale } from '@lh-ui/react'
import type { LhLocaleType } from '@lh-ui/react'
import {
  DEMO_ZH,
  DEMO_EN,
  DEMO_ZH_TW,
  DEMO_JA,
  DEMO_KO,
  DEMO_ES,
  DEMO_AR,
  DEMO_FR,
  DEMO_RU,
} from './demo-messages'

// Docusaurus locale 名 → @lh-ui/share 语言包注册键。
// 两者键名不一致的语言在此显式映射（Docusaurus 用短码， share 用 BCP47 全码）；
// 未列出的语言两者同名（zh-CN / zh-TW / es / ar / ru），故一一对应即可。
// 未识别的 locale 经 ?? 链回退到中文。
const DOCS_LOCALE_MAP: Record<string, string> = {
  'zh-CN': 'zh-CN',
  en: 'en-US',
  'zh-TW': 'zh-TW',
  ja: 'ja-JP',
  ko: 'ko-KR',
  es: 'es',
  ar: 'ar',
  fr: 'fr-FR',
  ru: 'ru',
}

lhlocale.add('zh-CN', DEMO_ZH)
lhlocale.add('en-US', DEMO_EN)
lhlocale.add('zh-TW', DEMO_ZH_TW)
lhlocale.add('ja-JP', DEMO_JA)
lhlocale.add('ko-KR', DEMO_KO)
lhlocale.add('es', DEMO_ES)
lhlocale.add('ar', DEMO_AR)
lhlocale.add('fr-FR', DEMO_FR)
lhlocale.add('ru', DEMO_RU)
lhlocale.setLocale(
  (DOCS_LOCALE_MAP[__LH_DOCS_LOCALE__] ?? __LH_DOCS_LOCALE__ ?? 'zh-CN') as LhLocaleType,
)
