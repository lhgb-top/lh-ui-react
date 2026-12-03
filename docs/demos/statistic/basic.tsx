import { LhStatistic, useLhLocale } from '@lh-ui/react'

export default function StatisticBasic() {
  const { t } = useLhLocale()

  return (
    <div className="demo-row">
      <LhStatistic title={t('docs.statistic.activeUsers')} value={98800} />
      <LhStatistic
        title={t('docs.statistic.transactionAmount')}
        value={12600.5}
        precision={2}
        prefix="¥"
      />
      <LhStatistic
        title={t('docs.statistic.totalViews')}
        value="99999999999999999999"
        separator=" "
      />
      <LhStatistic title={t('docs.statistic.completionRate')} value={87} suffix="%" />
    </div>
  )
}
