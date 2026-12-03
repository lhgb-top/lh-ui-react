import { useState } from 'react'
import { LhPullRefresh } from '@lh-ui/react'
import { useLhLocale } from '@lh-ui/react'

/**
 * PullRefresh demo：下拉刷新（松手触发 + 成功提示）。
 */
export default function PullRefreshBasic() {
  const { t } = useLhLocale()
  const [refreshing, setRefreshing] = useState(false)
  const [items, setItems] = useState<number[]>([1, 2, 3])
  const [times, setTimes] = useState(0)

  const onRefresh = () => {
    setTimeout(() => {
      setTimes((n) => n + 1)
      setItems([1, 2, 3].map((i) => i + (times + 1) * 3))
      setRefreshing(false)
    }, 800)
  }

  return (
    <div className="demo-col" style={{ maxWidth: 460 }}>
      <div
        style={{
          maxHeight: 220,
          overflowY: 'auto',
          border: '1px solid var(--lh-border-color, #E5E0D5)',
          borderRadius: 8,
          padding: '0 12px',
        }}
      >
        <LhPullRefresh modelValue={refreshing} onChange={setRefreshing} onRefresh={onRefresh}>
          {items.map((item) => (
            <div
              key={item}
              style={{ padding: '10px 0', borderBottom: '1px dashed var(--lh-border-color, #E5E0D5)' }}
            >
              {t('docs.pullRefresh.itemPrefix')} {item}
            </div>
          ))}
        </LhPullRefresh>
      </div>
      <p className="demo-note">
        {items.length} {t('docs.pullRefresh.itemsSuffix')} · {t('docs.pullRefresh.refreshedTip', { times })}
      </p>
    </div>
  )
}
