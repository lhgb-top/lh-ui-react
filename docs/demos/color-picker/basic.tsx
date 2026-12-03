import { useState } from 'react'
import { LhColorPicker, useLhLocale } from '@lh-ui/react'

const PREDEFINE = ['#2B4C7C', '#8C2F3B', '#3B6E4F', '#B8860B', '#4A4A4A', '#FAF6F0']

export default function ColorPickerBasic() {
  const { t } = useLhLocale()
  const [color, setColor] = useState('#2B4C7C')

  return (
    <div className="demo-col">
      <div className="demo-row" style={{ flexWrap: 'wrap' }}>
        <LhColorPicker value={color} onChange={setColor} predefine={PREDEFINE} showAlpha clearable ariaLabel={t('docs.colorPicker.label')} />
        <LhColorPicker defaultValue="#8C2F3B" size="small" />
        <LhColorPicker defaultValue="#3B6E4F" size="large" disabled />
      </div>
      <p className="demo-note">
        {t('docs.colorPicker.current')}：{color}
      </p>
    </div>
  )
}
