/**
 * 备案/版权 footer 行（Docusaurus 适配器，config 与 Copyright 覆写组件共用）
 *
 * 数据来自 docs/.beian/beian.json —— 由工作区根 scripts/sync-beian.mjs 从
 * lh-feng-mo-workspace 的 sharedSite 真源生成（含本站 beian.local.json 覆盖，
 * 机制见工作区 docs/备案资源同步方案.md）。本文件只负责渲染格式，不含数据副本。
 *
 * 渲染约定（与家族另九站一致）：
 * - 中文界面（lang 以 zh 开头）：版权 | ICP 备案 | 公安备案（带徽标图标）。
 * - 非中文界面：仅版权（英文署名）。
 * - 结束年份取当前年，禁止硬编码年份。
 *
 * 为什么不用 i18n 的 docusaurus-theme-classic/footer.json 翻译 copyright：
 * 经构建产物验证，theme-classic 的 Copyright 组件直接渲染 themeConfig 里的
 * 原始字符串，i18n 文件不生效（footer.json 的 copyright 键是模板残留）。
 * locale 差异由 src/theme/Footer/Copyright 覆写组件读 useDocusaurusContext 处理。
 */
import beianJson from '../.beian/beian.json'

interface BeianData {
  copyright: {
    holder: string
    holderEn: string
    foundedYear: number
    /** 站点 override 可追加的版权行 HTML（如许可证链接） */
    suffixHtml?: string
  }
  beian?: {
    /** 站点 override 可隐藏整行备案信息 */
    hide?: boolean
    police: { code: string; label: string; labelEn: string; url: string; icon: string }
    icp: { label: string; labelEn: string; url: string }
  }
}

const data = beianJson as BeianData

/** 是否中文界面（root=zh-CN、zh-TW 均算中文） */
const isZh = (lang: string): boolean => lang.startsWith('zh')

/**
 * 生成 footer 版权/备案行 HTML（dangerouslySetInnerHTML 渲染）。
 * @param lang 当前 locale（i18n.currentLocale）
 * @param iconUrl 公安备案图标完整 URL（config 侧拼 baseUrl，组件侧用 useBaseUrl）
 */
export function beianCopyrightHtml(lang: string, iconUrl: string): string {
  const year = new Date().getFullYear()
  const cy = data.copyright
  const parts = [`Copyright © ${cy.foundedYear}-${year} ${isZh(lang) ? cy.holder : cy.holderEn}`]
  if (cy.suffixHtml) parts.push(cy.suffixHtml)

  const beian = data.beian
  if (beian && !beian.hide && isZh(lang)) {
    parts.push(`<a href="${beian.icp.url}" target="_blank" rel="noopener">${beian.icp.label}</a>`)
    parts.push(
      `<a href="${beian.police.url}" target="_blank" rel="noopener">` +
        `<img src="${iconUrl}" alt="公安备案徽标" style="height:1em;width:auto;vertical-align:-0.15em;margin:0 2px">` +
        `${beian.police.label}</a>`,
    )
  }
  return parts.join(' | ')
}
