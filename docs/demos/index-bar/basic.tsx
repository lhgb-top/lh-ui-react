import { useState } from 'react'
import { LhIndexBar, LhIndexBarGroup, LhIndexBarItem } from '@lh-ui/react'
import { useLhLocale } from '@lh-ui/react'

/**
 * IndexBar demo：索引栏（点击 / 触摸定位分组）。
 */
export default function IndexBarBasic() {
  const { t } = useLhLocale()
  const [current, setCurrent] = useState('')

  const groups: Record<string, string[]> = {
    A: ['阿白', '阿黄'],
    B: ['柏舟', '薄荷'],
    C: ['春日', '椿'],
  }

  return (
    <div className="demo-col" style={{ gap: 18, maxWidth: 460 }}>
      <div
        style={{
          maxHeight: 260,
          overflowY: 'auto',
          border: '1px solid var(--lh-border-color, #E5E0D5)',
          borderRadius: 8,
        }}
      >
        <LhIndexBar indexList={['A', 'B', 'C']} onSelect={setCurrent}>
          {(['A', 'B', 'C'] as const).map((key) => (
            <LhIndexBarGroup key={key} index={key}>
              {groups[key].map((name) => (
                <LhIndexBarItem key={name}>{name}</LhIndexBarItem>
              ))}
            </LhIndexBarGroup>
          ))}
        </LhIndexBar>
      </div>
      <p className="demo-note">
        {t('docs.indexBar.currentTip', { current: current || '—' })}
      </p>
    </div>
  )
}
