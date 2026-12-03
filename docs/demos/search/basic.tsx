import { useState } from 'react'
import { LhSearch, useLhLocale } from '@lh-ui/react'

/**
 * Search demo：防抖回写 + Enter 提交 + 清除 / 取消。
 */
export default function SearchBasic() {
  const { t } = useLhLocale()
  const [value, setValue] = useState('')
  const [times, setTimes] = useState(0)
  const [last, setLast] = useState('')

  return (
    <div className="demo-col" style={{ maxWidth: 460, gap: 16 }}>
      <LhSearch
        modelValue={value}
        onChange={setValue}
        placeholder={t('docs.search.placeholder')}
        ariaLabel={t('docs.search.currentValue')}
        onSearch={(v) => {
          setTimes((n) => n + 1)
          setLast(`${t('docs.search.lastPrefix')}「${v}」`)
        }}
        onClear={() => setLast(t('docs.search.clearedTip'))}
      />
      <LhSearch
        modelValue={value}
        onChange={setValue}
        shape="square"
        cancelText={t('docs.search.cancel')}
        onCancel={() => setLast(t('docs.search.cancelTip'))}
      />
      <p className="demo-note">
        {`${t('docs.search.currentValue')}：${value || t('docs.search.empty')}｜${t(
          'docs.search.submitTip',
          { times },
        )}：${last || t('docs.search.notSubmitted')}`}
      </p>
    </div>
  )
}
