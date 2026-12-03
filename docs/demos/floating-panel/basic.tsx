import { useState } from 'react'
import { LhFloatingPanel } from '@lh-ui/react'

const ITEMS = Array.from({ length: 24 }, (_, i) => `条目 ${i + 1}`)

/**
 * FloatingPanel demo：默认锚点（[60, '40%']）受控档位 + 自定义头部 + 纯 px 锚点。
 */
export default function FloatingPanelBasic() {
  const [open, setOpen] = useState(true)
  const [index, setIndex] = useState(0)

  return (
    <div
      className="demo-col"
      style={{ gap: 12, maxWidth: 520 }}
    >
      <div
        className="demo-row"
        style={{ gap: 12 }}
      >
        <button
          type="button"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? '卸载面板' : '挂载面板'}
        </button>
        <span>当前档位下标：{index}</span>
      </div>
      <p>按住头部把手或内容区上下拖拽，松手吸附到最近锚点档。</p>
      {open ? (
        <LhFloatingPanel
          anchors={[60, '40%']}
          modelValue={index}
          onIndexChange={setIndex}
        >
          <div style={{ padding: '4px 16px 12px' }}>
            {ITEMS.map((item) => (
              <p
                key={item}
                style={{ margin: '8px 0' }}
              >
                {item}
              </p>
            ))}
          </div>
        </LhFloatingPanel>
      ) : null}
    </div>
  )
}
