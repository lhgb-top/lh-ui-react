import { useState } from 'react'
import { LhAffix, useLhLocale } from '@lh-ui/react'

export default function AffixBasic() {
  const { t } = useLhLocale()
  /** 吸顶 / 吸底翻转状态（onChange 抛出，用于 demo 展示） */
  const [topFixed, setTopFixed] = useState(false)
  const [bottomFixed, setBottomFixed] = useState(false)

  return (
    <div className="demo-col">
      <div className="demo-affix-zone">
        <LhAffix offsetTop={8} onChange={setTopFixed}>
          <div className="demo-affix-bar">{t('docs.affix.topBar')}</div>
        </LhAffix>
        <p className="demo-affix-text">{t('docs.affix.zoneHint')}</p>
      </div>
      <p>
        {t('docs.affix.topState')}
        {topFixed ? t('docs.affix.fixed') : t('docs.affix.unfixed')}
      </p>
      <div className="demo-affix-zone">
        <LhAffix offsetBottom={8} onChange={setBottomFixed}>
          <div className="demo-affix-bar">{t('docs.affix.bottomBar')}</div>
        </LhAffix>
        <p className="demo-affix-text">{t('docs.affix.zoneHint')}</p>
      </div>
      <p>
        {t('docs.affix.bottomState')}
        {bottomFixed ? t('docs.affix.fixed') : t('docs.affix.unfixed')}
      </p>
    </div>
  )
}
