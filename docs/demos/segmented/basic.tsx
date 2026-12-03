import { useState } from 'react'
import { LhSegmented, useLhLocale } from '@lh-ui/react'
import type { LhSegmentedValue } from '@lh-ui/react'

export default function SegmentedBasic() {
  const [view, setView] = useState<LhSegmentedValue>('list')
  const [seg, setSeg] = useState<LhSegmentedValue>('day')
  const { t } = useLhLocale()

  return (
    <div className="demo-col">
      <div className="demo-row">
        <LhSegmented
          value={view}
          onChange={setView}
          options={[
            { label: t('docs.segmented.list'), value: 'list' },
            { label: t('docs.segmented.card'), value: 'card' },
            { label: t('docs.segmented.table'), value: 'table' },
          ]}
        />
        <span>
          {t('docs.common.currentValue')}
          {view}
        </span>
      </div>
      <div className="demo-row">
        <LhSegmented
          value={seg}
          onChange={setSeg}
          block
          options={[
            { label: t('docs.segmented.day'), value: 'day' },
            { label: t('docs.segmented.week'), value: 'week' },
            { label: t('docs.segmented.month'), value: 'month', disabled: true },
          ]}
        />
      </div>
      <div className="demo-row">
        <LhSegmented
          value="list"
          disabled
          options={[
            { label: t('docs.segmented.list'), value: 'list' },
            { label: t('docs.segmented.card'), value: 'card' },
            { label: t('docs.segmented.table'), value: 'table' },
          ]}
        />
      </div>
    </div>
  )
}
