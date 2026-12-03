import { LhText, useLhLocale } from '@lh-ui/react'

export default function TextFeatures() {
  const { t } = useLhLocale()

  return (
    <div className="demo-column">
      {/* mark / code 为行内修饰：避免 p 嵌套 p，外层不使用 LhText 包裹 */}
      <div className="demo-row">
        <LhText mark>{t('docs.text.mark')}</LhText>
        <span>——</span>
        <LhText code>{t('docs.text.code')}</LhText>
      </div>
      <LhText ellipsis copyable>
        {t('docs.text.copyable')}
      </LhText>
      <LhText ellipsis={2}>{t('docs.text.rows')}</LhText>
      <LhText strong italic underline>
        {t('docs.text.title')}
      </LhText>
    </div>
  )
}
