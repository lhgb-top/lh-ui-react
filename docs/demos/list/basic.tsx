import { useCallback, useRef, useState } from 'react'
import { LhList } from '@lh-ui/react'
import { useLhLocale } from '@lh-ui/react'

const PAGE_SIZE = 8
const TOTAL = 20

/**
 * List 触底加载 demo：滚动容器内模拟分页（定时器模拟网络），
 * 第一次触底模拟失败（error 受控 + 点击重试），数据拉满进入 finished。
 */
export default function ListBasic() {
  const { t } = useLhLocale()
  const [items, setItems] = useState<number[]>([])
  const [loading, setLoading] = useState(false)
  const [finished, setFinished] = useState(false)
  const [error, setError] = useState(false)
  const attempts = useRef(0)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)

  const fetchPage = useCallback(() => {
    setLoading(true)
    timerRef.current = setTimeout(() => {
      attempts.current += 1
      setLoading(false)
      // 第一次触底模拟失败：error 受控展示重试入口
      if (attempts.current === 1) {
        setError(true)
        return
      }
      setItems((prev) => {
        const next: number[] = []
        for (let i = 0; i < PAGE_SIZE; i += 1) {
          const item = prev.length + 1
          if (item <= TOTAL) next.push(item)
        }
        if (prev.length + next.length >= TOTAL) setFinished(true)
        return [...prev, ...next]
      })
    }, 600)
  }, [])

  return (
    <div className="demo-col" style={{ maxWidth: 460 }}>
      <div
        style={{
          maxHeight: 240,
          overflowY: 'auto',
          border: '1px solid var(--lh-border-color, #E5E0D5)',
          borderRadius: 8,
          padding: '0 12px',
        }}
      >
        <LhList
          loading={loading}
          finished={finished}
          error={error}
          emptyText={t('docs.list.emptyDemo')}
          onLoad={fetchPage}
          onErrorChange={setError}
        >
          {items.map((item) => (
            <div
              key={item}
              style={{
                padding: '10px 0',
                borderBottom: '1px dashed var(--lh-border-color, #E5E0D5)',
              }}
            >
              {`${t('docs.list.orderPrefix')} ${item}`}
            </div>
          ))}
        </LhList>
      </div>
      <p className="demo-note">
        {`${t('docs.list.loadTip')} ${items.length} ${t('docs.list.loadTipSuffix')}`}
      </p>
    </div>
  )
}
