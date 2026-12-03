import { LhEllipsis } from '@lh-ui/react'

/**
 * Ellipsis demo：单行 / 多行 / middle / 可展开。
 */
export default function EllipsisBasic() {
  const longText =
    'lh-ui 是一个跨端组件库家族，双血脉架构，八仓齐发，文档站十站齐备，中表里外共十仓。'

  return (
    <div className="demo-col" style={{ gap: 18, maxWidth: 360 }}>
      <LhEllipsis content={longText} />
      <LhEllipsis content={longText} rows={2} />
      <LhEllipsis content={longText} position="middle" />
      <LhEllipsis content={longText} rows={2} expandable />
    </div>
  )
}
