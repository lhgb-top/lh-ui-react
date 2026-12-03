import { useState } from 'react'
import { LhTransfer, useLhLocale } from '@lh-ui/react'
import type { LhTransferItem } from '@lh-ui/react'

export default function TransferBasic() {
  const { t } = useLhLocale()
  // value = 左侧（源）保留的键列表；初始为空即全部在右栏
  const [value, setValue] = useState<(string | number)[]>([])

  const data: LhTransferItem[] = [
    { key: 'ink', label: t('docs.transfer.inkWash') },
    { key: 'danqing', label: t('docs.transfer.danqing') },
    { key: 'gongbi', label: t('docs.transfer.gongbi') },
    { key: 'blank', label: t('docs.transfer.blank') },
    { key: 'xieyi', label: t('docs.transfer.xieyi') },
    { key: 'seal', label: t('docs.transfer.sealDisabled'), disabled: true },
  ]

  return (
    <div className="demo-col" style={{ width: '100%' }}>
      <LhTransfer data={data} value={value} onChange={(next) => setValue(next)} />
      <p>
        {t('docs.common.currentValue')}
        {value.length ? value.join(' / ') : t('docs.common.unselected')}
      </p>
    </div>
  )
}
