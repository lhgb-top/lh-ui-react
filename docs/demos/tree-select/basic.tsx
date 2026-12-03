import { useState } from 'react'
import { LhTreeSelect, useLhLocale } from '@lh-ui/react'
import type { LhTreeNode } from '@lh-ui/react'

export default function TreeSelectBasic() {
  const { t } = useLhLocale()
  const [value, setValue] = useState<string>()
  const [multiValue, setMultiValue] = useState<string[]>([])

  const data: LhTreeNode[] = [
    {
      key: 'frontend',
      label: t('docs.treeSelect.frontend'),
      children: [
        { key: 'vue', label: t('docs.treeSelect.vue') },
        { key: 'react', label: t('docs.treeSelect.react') },
      ],
    },
    {
      key: 'backend',
      label: t('docs.treeSelect.backend'),
      children: [{ key: 'node', label: t('docs.treeSelect.node') }],
    },
  ]

  return (
    <div className="demo-col" style={{ width: '260px' }}>
      <p style={{ margin: 0 }}>{t('docs.treeSelect.singleLabel')}</p>
      <LhTreeSelect
        data={data}
        value={value}
        placeholder={t('docs.treeSelect.placeholder')}
        onChange={(next) => setValue(next as string | undefined)}
      />
      <p>{t('docs.common.currentValue')}{value ?? t('docs.common.unselected')}</p>
      <p style={{ margin: 0 }}>{t('docs.treeSelect.multiLabel')}</p>
      <LhTreeSelect
        data={data}
        value={multiValue}
        multiple
        placeholder={t('docs.treeSelect.multiPlaceholder')}
        onChange={(next) => setMultiValue(Array.isArray(next) ? next : [])}
      />
      <p>
        {t('docs.common.currentValue')}
        {multiValue.length ? multiValue.join('、') : t('docs.common.empty')}
      </p>
    </div>
  )
}
