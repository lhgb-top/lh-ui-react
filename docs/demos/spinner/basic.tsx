import { LhSpinner, useLhLocale } from '@lh-ui/react'

export default function SpinnerBasic() {
  const { t } = useLhLocale()

  return (
    <div className="demo-col">
      {/* 尺寸：mini / small / medium / large / x-large（直径 12–40px） */}
      <div className="demo-row">
        <LhSpinner size="mini" />
        <LhSpinner size="small" />
        <LhSpinner size="medium" />
        <LhSpinner size="large" />
        <LhSpinner size="x-large" />
      </div>
      {/* 自定义颜色：CSS color 值，未传时继承 currentColor */}
      <div className="demo-row">
        <LhSpinner color="#8f9779" />
        <LhSpinner color="#b55442" />
        <LhSpinner color="#4a6fa5" />
      </div>
      {/* 行内语境：与文本混排，跟随基线对齐 */}
      <div className="demo-row">
        <LhSpinner size="small" />
        <span>{t('docs.spinner.loading')}</span>
      </div>
    </div>
  )
}
