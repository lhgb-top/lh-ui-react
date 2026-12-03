import { useState } from 'react'
import { LhSlider, useLhLocale } from '@lh-ui/react'

export default function SliderBasic() {
  const [single, setSingle] = useState(30)
  const [rangeValue, setRangeValue] = useState<[number, number]>([20, 60])
  const { t } = useLhLocale()

  return (
    <div className="demo-col">
      <div className="demo-row">
        <LhSlider value={single} onChange={(v) => setSingle(typeof v === 'number' ? v : v[0])} />
        <span>
          {t('docs.common.currentValue')}
          {single}
        </span>
      </div>
      <div className="demo-row">
        <LhSlider value={rangeValue} range onChange={(v) => setRangeValue(Array.isArray(v) ? v : [v, v])} />
        <span>
          {t('docs.common.currentValue')}[{rangeValue[0]}, {rangeValue[1]}]
        </span>
      </div>
      <div className="demo-row">
        <LhSlider defaultValue={40} step={10} showInput />
        <LhSlider defaultValue={40} disabled />
      </div>
      <div className="demo-row">
        <LhSlider defaultValue={30} size="small" />
        <LhSlider defaultValue={60} size="large" />
      </div>
      <div className="demo-row">
        <LhSlider
          defaultValue={40}
          marks={{
            0: t('docs.slider.markMin'),
            50: t('docs.slider.markMid'),
            100: t('docs.slider.markMax'),
          }}
        />
      </div>
    </div>
  )
}
