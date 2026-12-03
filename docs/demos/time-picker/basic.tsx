import { useState } from 'react'
import { LhTimePicker, useLhLocale } from '@lh-ui/react'

export default function TimePickerBasic() {
  const [value, setValue] = useState<Date | null>(null)
  const { t } = useLhLocale()

  return (
    <div className="demo-col">
      <div style={{ width: '240px' }}>
        <LhTimePicker value={value} onChange={(val) => setValue(val)} />
        <p>
          {t('docs.common.currentValue')}
          {value ? value.toLocaleTimeString() : t('docs.common.unselected')}
        </p>
      </div>
      <div style={{ width: '240px' }}>
        <LhTimePicker disabled />
      </div>
      <div style={{ width: '240px' }}>
        <LhTimePicker format="HH:mm" placeholder={t('docs.timePicker.shortPlaceholder')} />
      </div>
    </div>
  )
}
