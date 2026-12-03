import { useState } from 'react'
import { LhRate, useLhLocale } from '@lh-ui/react'

export default function RateBasic() {
  const [rate1, setRate1] = useState(3)
  const [rate2, setRate2] = useState(3.5)
  const [rate3, setRate3] = useState(8)
  const [rate5, setRate5] = useState(4)
  const { t } = useLhLocale()

  return (
    <div className="demo-col">
      <div className="demo-row">
        <LhRate value={rate1} onChange={setRate1} />
        <span>
          {t('docs.common.currentValue')}
          {rate1}
        </span>
      </div>
      <div className="demo-row">
        <LhRate value={rate2} onChange={setRate2} allowHalf />
        <LhRate value={4.5} readonly allowHalf showScore />
      </div>
      <div className="demo-row">
        <LhRate value={rate3} onChange={setRate3} max={10} />
        <LhRate value={3} disabled />
        <LhRate value={rate5} onChange={setRate5} character={t('docs.rate.character')} />
      </div>
    </div>
  )
}
