import { useRef, useState } from 'react'
import { LhImagePreview, type LhImagePreviewRef } from '@lh-ui/react'

const IMAGES = [
  'https://lh-ui.example/ink-1.jpg',
  'https://lh-ui.example/ink-2.jpg',
  'https://lh-ui.example/ink-3.jpg',
]

/**
 * ImagePreview demo：命令式打开（ref）/ 受控 modelValue / 非循环翻页。
 */
export default function ImagePreviewBasic() {
  const ref = useRef<LhImagePreviewRef>(null)
  const [index, setIndex] = useState(-1)

  return (
    <div className="demo-col" style={{ gap: 18, maxWidth: 480 }}>
      <div className="demo-row" style={{ gap: 12, flexWrap: 'wrap' }}>
        <button type="button" onClick={() => ref.current?.open(0)}>
          命令式打开第 1 张
        </button>
        <button type="button" onClick={() => ref.current?.open(2)}>
          命令式打开第 3 张
        </button>
        <button
          type="button"
          onClick={() => setIndex((current) => (current < 0 ? 1 : -1))}
        >
          受控切换第 2 张
        </button>
        <button type="button" onClick={() => ref.current?.close()}>
          命令式关闭
        </button>
      </div>

      {/* 命令式（非受控）：打开 / 关闭由 ref 承担 */}
      <LhImagePreview ref={ref} images={IMAGES} />

      {/* 受控：modelValue 驱动，onIndexChange / onClose 回灌状态，非循环翻页 */}
      <LhImagePreview
        images={IMAGES}
        modelValue={index}
        loop={false}
        onIndexChange={setIndex}
        onClose={() => setIndex(-1)}
      />
    </div>
  )
}
