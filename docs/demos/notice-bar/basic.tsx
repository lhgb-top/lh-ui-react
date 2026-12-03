import { LhNoticeBar } from '@lh-ui/react'

/**
 * NoticeBar demo：跑马灯 / 多行轮播 / 可关闭 / 静止模式 / 自定义速率。
 */
export default function NoticeBarBasic() {
  return (
    <div className="demo-col" style={{ gap: 12, maxWidth: 520 }}>
      <LhNoticeBar text="lh-ui 家族：八端一令牌的跨端组件库体系，公告滚动播报中。" />
      <LhNoticeBar
        text="第一条公告。\n第二条公告。\n第三条公告。"
        speed={90}
        delay={600}
        leftIcon="star"
      />
      <LhNoticeBar text="可关闭的公告：点击右侧按钮隐藏本条。" closeable />
      <LhNoticeBar text="静止模式公告：不滚动，直接展示全文。" mode="none" />
    </div>
  )
}
