import { useState } from 'react'
import { LhInputTag, useLhLocale } from '@lh-ui/react'

export default function InputTagBasic() {
  const { t } = useLhLocale()
  const [tags, setTags] = useState<string[]>(['水墨', '留白'])

  return (
    <div className="demo-col">
      <div className="demo-row" style={{ maxWidth: 420 }}>
        <LhInputTag
          value={tags}
          onChange={setTags}
          placeholder={t('docs.inputTag.placeholder')}
          ariaLabel={t('docs.inputTag.label')}
        />
        <p className="demo-note">
          {t('docs.inputTag.current')}：{tags.join('、') || '—'}
        </p>
      </div>
      <div className="demo-row" style={{ maxWidth: 420 }}>
        <LhInputTag trigger="comma" placeholder={t('docs.inputTag.commaPlaceholder')} />
        <LhInputTag defaultValue={['只读']} readonly />
        <LhInputTag defaultValue={['禁用']} disabled />
      </div>
    </div>
  )
}
