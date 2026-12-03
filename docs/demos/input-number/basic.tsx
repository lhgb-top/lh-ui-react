import { useState } from 'react'
import { LhInputNumber, useLhLocale } from '@lh-ui/react'

export default function InputNumberBasic() {
  const [count, setCount] = useState<number | null>(1)
  const [level, setLevel] = useState<number | null>(5)
  const [precise, setPrecise] = useState<number | null>(1)
  const [strict, setStrict] = useState<number | null>(10)
  const { t } = useLhLocale()

  return (
    <div className="demo-col">
      <div className="demo-row">
        <LhInputNumber value={count} onChange={setCount} />
        <span>
          {t('docs.common.currentValue')}
          {count ?? t('docs.common.empty')}
        </span>
      </div>
      <div className="demo-row">
        <LhInputNumber value={level} onChange={setLevel} min={1} max={10} />
        <span>{t('docs.inputNumber.rangeHint')}</span>
      </div>
      <div className="demo-row">
        <LhInputNumber
          value={precise}
          onChange={setPrecise}
          precision={2}
          placeholder={t('docs.inputNumber.precisionPlaceholder')}
        />
        <LhInputNumber
          value={strict}
          onChange={setStrict}
          step={10}
          stepStrictly
          placeholder={t('docs.inputNumber.strictPlaceholder')}
        />
        <LhInputNumber defaultValue={5} disabled />
      </div>
      <div className="demo-row">
        <LhInputNumber defaultValue={1} size="small" />
        <LhInputNumber defaultValue={1} size="medium" />
        <LhInputNumber defaultValue={1} size="large" />
        <LhInputNumber
          defaultValue={1}
          controls={false}
          placeholder={t('docs.inputNumber.noControls')}
        />
      </div>
    </div>
  )
}
