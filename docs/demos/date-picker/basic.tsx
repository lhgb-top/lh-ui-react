import { useState } from 'react'
import { LhDatePicker, useLhLocale } from '@lh-ui/react'

export default function DatePickerBasic() {
  const [value, setValue] = useState<Date | null>(null)
  const { t } = useLhLocale()

  return (
    <div className="demo-col">
      <div style={{ width: '240px' }}>
        <LhDatePicker value={value} onChange={(val) => setValue(val as Date | null)} />
        <p>
          {t('docs.common.currentValue')}
          {value ? value.toLocaleDateString() : t('docs.common.unselected')}
        </p>
      </div>
      <div style={{ width: '240px' }}>
        <LhDatePicker disabled />
      </div>
      <div style={{ width: '240px' }}>
        <LhDatePicker mode="month" placeholder={t('docs.datePicker.monthPlaceholder')} />
      </div>
    </div>
  )
}
