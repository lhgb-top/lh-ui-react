import { LhAutoComplete } from '@lh-ui/react'
import type { LhAutocompleteOption } from '@lh-ui/react'

const options: LhAutocompleteOption[] = [
  { label: '水墨', value: 'ink' },
  { label: '工笔', value: 'fine-brush' },
  { label: '写意', value: 'freehand' },
  { label: '青绿山水（禁用）', value: 'blue-green', disabled: true },
]

export default function AutoCompleteFeatures() {
  return (
    <div className="demo-column">
      <div className="demo-row">
        {/* trigger=focus：聚焦即展示全部候选；clearable：输入后有清空按钮 */}
        <LhAutoComplete options={options} trigger="focus" clearable />
      </div>
    </div>
  )
}
