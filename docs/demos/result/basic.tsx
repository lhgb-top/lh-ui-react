import { LhResult, LhButton, useLhLocale } from '@lh-ui/react'

export default function ResultBasic() {
  const { t } = useLhLocale()

  return (
    <div className="demo-col">
      <div className="demo-row">
        <LhResult status="success" title={t('docs.result.successTitle')} subTitle={t('docs.result.successSubTitle')} />
        <LhResult status="error" title={t('docs.result.errorTitle')} subTitle={t('docs.result.errorSubTitle')} />
      </div>
      <div className="demo-row">
        <LhResult
          status="warning"
          title={t('docs.result.warningTitle')}
          extra={<LhButton type="primary">{t('docs.result.retry')}</LhButton>}
        />
        <LhResult status="info" title={t('docs.result.infoTitle')} />
      </div>
    </div>
  )
}
