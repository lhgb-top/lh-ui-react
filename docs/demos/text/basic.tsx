import { LhText, useLhLocale } from '@lh-ui/react'

export default function TextBasic() {
  const { t } = useLhLocale()

  return (
    <div className="demo-column">
      <LhText level="h1">{t('docs.text.title')} H1</LhText>
      <LhText level="h2">{t('docs.text.title')} H2</LhText>
      <LhText level="h3">{t('docs.text.title')} H3</LhText>
      <LhText>{t('docs.text.paragraph')}</LhText>
      <LhText level="caption">{t('docs.text.secondary')}</LhText>
      <div className="demo-row">
        <LhText type="success">{t('docs.text.success')}</LhText>
        <LhText type="warning">{t('docs.text.warning')}</LhText>
        <LhText type="danger">{t('docs.text.danger')}</LhText>
      </div>
    </div>
  )
}
