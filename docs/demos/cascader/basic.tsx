import { useState } from 'react'
import { LhCascader, useLhLocale } from '@lh-ui/react'
import type { LhCascaderNode } from '@lh-ui/react'

export default function CascaderBasic() {
  const { t } = useLhLocale()
  const [value, setValue] = useState<(string | number)[]>([])

  const options: LhCascaderNode[] = [
    {
      label: t('docs.cascader.figure'),
      value: 'figure',
      children: [
        {
          label: t('docs.cascader.lady'),
          value: 'lady',
          children: [{ label: t('docs.cascader.qin'), value: 'qin' }],
        },
        {
          label: t('docs.cascader.sage'),
          value: 'sage',
          children: [{ label: t('docs.cascader.chess'), value: 'chess' }],
        },
      ],
    },
    {
      label: t('docs.cascader.landscape'),
      value: 'landscape',
      children: [
        {
          label: t('docs.cascader.spring'),
          value: 'spring',
          children: [{ label: t('docs.cascader.willow'), value: 'willow' }],
        },
        {
          label: t('docs.cascader.autumn'),
          value: 'autumn',
          children: [{ label: t('docs.cascader.maple'), value: 'maple' }],
        },
      ],
    },
  ]

  return (
    <div className="demo-col" style={{ width: '260px' }}>
      <LhCascader
        value={value}
        options={options}
        placeholder={t('docs.cascader.placeholder')}
        onChange={(next) => setValue(next)}
      />
      <p>
        {t('docs.common.currentValue')}
        {value.length ? value.join(' / ') : t('docs.common.unselected')}
      </p>
    </div>
  )
}
