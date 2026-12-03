import { useState } from 'react'
import { LhAutoComplete, useLhLocale } from '@lh-ui/react'
import type { LhAutocompleteOption } from '@lh-ui/react'

const options: LhAutocompleteOption[] = [
  { label: '水墨', value: 'ink' },
  { label: '工笔', value: 'fine-brush' },
  { label: '写意', value: 'freehand' },
  { label: '青绿山水', value: 'blue-green' },
]

export default function AutoCompleteBasic() {
  const { t } = useLhLocale()
  const [selected, setSelected] = useState<string>('')

  return (
    <div className="demo-column">
      <LhAutoComplete
        options={options}
        placeholder={t('docs.autocomplete.placeholder')}
        onSelect={(option) => setSelected(String(option.label))}
      />
      <div className="demo-row">
        <span>{t('docs.autocomplete.selected')}：</span>
        <strong>{selected || '—'}</strong>
      </div>
    </div>
  )
}
