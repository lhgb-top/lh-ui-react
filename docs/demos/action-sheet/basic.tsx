import { useState } from 'react'
import { LhActionSheet } from '@lh-ui/react'
import type { LhActionSheetItem } from '@lh-ui/react'

const ITEMS: LhActionSheetItem[] = [
  { name: '拍照', subname: '使用相机拍摄' },
  { name: '从相册选择' },
  { name: '删除', color: 'danger' },
  { name: '不可用项', disabled: true },
]

/**
 * ActionSheet demo：受控显隐 / 分组与禁用 / 遮罩与取消。
 */
export default function ActionSheetBasic() {
  const [visible, setVisible] = useState(false)

  return (
    <div className="demo-col" style={{ gap: 12, maxWidth: 520 }}>
      <button type="button" onClick={() => setVisible(true)}>
        打开动作面板
      </button>
      <span>当前显隐：{String(visible)}</span>
      <LhActionSheet
        modelValue={visible}
        title="请选择操作方式"
        items={ITEMS}
        onSelect={(index) => console.log('选中', index)}
        onCancel={() => console.log('取消')}
        onUpdate:modelValue={setVisible}
      />
    </div>
  )
}
