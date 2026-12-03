import { LhTimeline, LhTimelineItem, useLhLocale } from '@lh-ui/react'

export default function TimelineBasic() {
  const { t } = useLhLocale()

  return (
    <div className="demo-col">
      {/* 基础用法：timestamp + 语义类型着色 */}
      <LhTimeline>
        <LhTimelineItem timestamp="2026-09-01">{t('docs.timeline.basicTitle1')}</LhTimelineItem>
        <LhTimelineItem timestamp="2026-09-15" type="success">
          {t('docs.timeline.basicTitle2')}
        </LhTimelineItem>
        <LhTimelineItem timestamp="2026-09-25" type="warning">
          {t('docs.timeline.basicTitle3')}
        </LhTimelineItem>
      </LhTimeline>

      {/* 左右交替：alternate 模式，奇偶项分居中央轴两侧 */}
      <LhTimeline mode="alternate">
        <LhTimelineItem timestamp="Q1">{t('docs.timeline.altTitle1')}</LhTimelineItem>
        <LhTimelineItem timestamp="Q2">{t('docs.timeline.altTitle2')}</LhTimelineItem>
        <LhTimelineItem timestamp="Q3" type="danger">
          {t('docs.timeline.altTitle3')}
        </LhTimelineItem>
      </LhTimeline>

      {/* 空心节点：hollow 常用于未完成的节点 */}
      <LhTimeline>
        <LhTimelineItem timestamp="Q1" hollow>
          {t('docs.timeline.hollowTitle1')}
        </LhTimelineItem>
        <LhTimelineItem timestamp="Q2">{t('docs.timeline.hollowTitle2')}</LhTimelineItem>
        <LhTimelineItem timestamp="Q3" type="success">
          {t('docs.timeline.hollowTitle3')}
        </LhTimelineItem>
      </LhTimeline>
    </div>
  )
}
