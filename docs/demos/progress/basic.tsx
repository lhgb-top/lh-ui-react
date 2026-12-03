import { useState } from 'react'
import { LhButton, LhProgress, useLhLocale } from '@lh-ui/react'

export default function ProgressBasic() {
  const [percentage, setPercentage] = useState(30)
  const { t } = useLhLocale()

  return (
    <div className="demo-col">
      <LhProgress percentage={60} />
      <LhProgress percentage={100} />
      <LhProgress percentage={80} status="warning" />
      <LhProgress percentage={40} status="exception" />
      <LhProgress percentage={55} color="#B8860B" />
      <LhProgress
        percentage={70}
        color={(p) => `hsl(${p * 1.2}, 60%, 45%)`}
        format={(p) => `${p} ${t('docs.progress.unit')}`}
      />
      <div className="demo-row">
        <LhProgress type="circle" percentage={75} />
        <LhProgress type="circle" percentage={100} width={100} strokeWidth={8} />
      </div>
      <LhProgress percentage={45} showText={false} />
      <div className="demo-row">
        <LhButton size="small" onClick={() => setPercentage((p) => Math.max(0, p - 10))}>
          {t('docs.progress.decrease')}
        </LhButton>
        <LhProgress percentage={percentage} sx={{ flex: '1' }} />
        <LhButton size="small" onClick={() => setPercentage((p) => Math.min(100, p + 10))}>
          {t('docs.progress.increase')}
        </LhButton>
      </div>
    </div>
  )
}
