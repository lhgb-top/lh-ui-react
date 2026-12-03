import { useState } from 'react'
import { LhBacktop, useLhLocale } from '@lh-ui/react'

export default function BacktopBasic() {
  const { t } = useLhLocale()
  /** 最近一次滚动停止位置（null 表示尚未滚动过） */
  const [lastStop, setLastStop] = useState<number | null>(null)

  return (
    <div className="demo-col">
      <LhBacktop right={24} bottom={24} />
      <LhBacktop right={24} bottom={88} visibilityHeight={80} smooth={false} />
      <LhBacktop
        right={24}
        bottom={152}
        onScrollend={(scrollTop) => setLastStop(scrollTop)}
      />
      <p>
        {t('docs.backtop.lastStop')}
        {lastStop === null ? t('docs.backtop.notScrolled') : `${lastStop}px`}
      </p>
      <LhBacktop right={24} bottom={216}>{t('docs.backtop.topText')}</LhBacktop>
    </div>
  )
}
