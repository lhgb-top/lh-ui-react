import { LhHighlight } from '@lh-ui/react'

/**
 * Highlight demo：单关键词 / 多关键词 / 大小写归一 / 截断 + 自定义样式。
 */
export default function HighlightBasic() {
  const content = 'lh-ui 是一个跨端组件库家族，双血脉架构，八仓齐发'

  return (
    <div className="demo-col" style={{ gap: 18, maxWidth: 420 }}>
      <LhHighlight content={content} keywords="跨端" />
      <LhHighlight content={content} keywords={['lh-ui', '家族', '不存在']} />
      <LhHighlight content={content} keywords="LH-UI" caseSensitive />
      <LhHighlight
        content={content}
        keywords="双血脉"
        maxLength={16}
        highlightClass="demo-highlight-mark"
        highlightStyle="color: #E4007E"
      />
    </div>
  )
}
