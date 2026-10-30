/**
 * 页脚版权/备案行覆写（Docusaurus theme-classic swizzle：替换 @theme/Footer/Copyright）
 *
 * 原实现把 themeConfig.footer.copyright 原样 dangerouslySetInnerHTML；
 * 这里改为按当前 locale 从 docs/.beian/beian.json（同步产物）生成版权/备案行——
 * 中文界面展示 ICP + 公安备案（带图标），非中文仅版权，结束年份动态取当前年。
 *
 * config 里的 footer.copyright 保留为中文兜底串：仅当本覆写被删除/降级时
 * 由原主题渲染，避免页脚版权空缺。
 */
import type { ReactNode } from 'react'
import useBaseUrl from '@docusaurus/useBaseUrl'
import useDocusaurusContext from '@docusaurus/useDocusaurusContext'
import { beianCopyrightHtml } from '../../../beian'

export default function FooterCopyright(): ReactNode {
  const {
    i18n: { currentLocale },
  } = useDocusaurusContext()
  const iconUrl = useBaseUrl('assets/icons/beian.png')
  const html = beianCopyrightHtml(currentLocale, iconUrl)
  return <div className="footer__copyright" dangerouslySetInnerHTML={{ __html: html }} />
}
