import { LhLink, useLhLocale } from '@lh-ui/react'

export default function LinkBasic() {
  const { t } = useLhLocale()

  return (
    <div className="demo-column">
      <div className="demo-row">
        <LhLink href="#/components/link">{t('docs.link.basic')}</LhLink>
        <LhLink href="#/components/link" type="primary">
          {t('docs.link.primary')}
        </LhLink>
        <LhLink href="#/components/link" type="success">
          {t('docs.link.success')}
        </LhLink>
        <LhLink href="#/components/link" type="warning">
          {t('docs.link.warning')}
        </LhLink>
        <LhLink href="#/components/link" type="danger">
          {t('docs.link.danger')}
        </LhLink>
      </div>
      <div className="demo-row">
        <LhLink href="#/components/link" underline="always">
          {t('docs.link.always')}
        </LhLink>
        <LhLink href="#/components/link" underline="none">
          {t('docs.link.none')}
        </LhLink>
        <LhLink href="#/components/link" disabled>
          {t('docs.link.disabled')}
        </LhLink>
        <LhLink href="https://www.lhgb.top" target="_blank" rel="noopener">
          {t('docs.link.external')}
          <span aria-hidden="true">↗</span>
        </LhLink>
      </div>
    </div>
  )
}
