import { LhInput, useLhLocale } from '@lh-ui/react'

// label 五档位置：float（默认浮动）/ top / bottom / left / right
// labelWidth 仅 left / right 内联位置生效，这里统一给 80px 便于观察定宽对齐
export default function InputLabelPosition() {
  const { t } = useLhLocale()

  return (
    <div className="demo-col" style={{ width: '320px' }}>
      <LhInput label={t('docs.input.labelDemo')} />
      <LhInput label={t('docs.input.labelTop')} labelPosition="top" />
      <LhInput label={t('docs.input.labelBottom')} labelPosition="bottom" />
      <LhInput label={t('docs.input.labelLeft')} labelPosition="left" labelWidth={80} />
      <LhInput label={t('docs.input.labelRight')} labelPosition="right" labelWidth={80} />
    </div>
  )
}
