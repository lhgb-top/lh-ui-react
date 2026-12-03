import { LhWatermark } from '@lh-ui/react'

/**
 * Watermark demo：文字水印（tile canvas 离屏平铺）。
 */
export default function WatermarkBasic() {
  return (
    <div className="demo-col" style={{ gap: 18, maxWidth: 460 }}>
      <LhWatermark content="lh-ui 家族" fontSize={16} gapX={120}>
        <div
          style={{
            minHeight: 140,
            padding: 16,
            border: '1px solid var(--lh-border-color, #E5E0D5)',
            borderRadius: 8,
            background: '#fff',
          }}
        >
          <p>受保护的内容：水印叠加在本区域之上，不阻断交互。</p>
        </div>
      </LhWatermark>
      <LhWatermark content="关闭态" disabled>
        <div
          style={{
            minHeight: 80,
            padding: 16,
            border: '1px solid var(--lh-border-color, #E5E0D5)',
            borderRadius: 8,
          }}
        >
          <p>disabled：不渲染水印层。</p>
        </div>
      </LhWatermark>
    </div>
  )
}
