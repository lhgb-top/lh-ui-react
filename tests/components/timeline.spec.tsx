import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/react'
import { createRef } from 'react'
import { LhTimeline, LhTimelineItem } from '@/components/timeline'

describe('LhTimeline', () => {
  it('渲染 ol.lh-timeline 与全部条目', () => {
    const { container } = render(
      <LhTimeline>
        <LhTimelineItem timestamp="2026-09-01">立项评审</LhTimelineItem>
        <LhTimelineItem timestamp="2026-09-15">一期交付</LhTimelineItem>
        <LhTimelineItem timestamp="2026-09-25">验收进行中</LhTimelineItem>
      </LhTimeline>,
    )
    expect(container.querySelector('ol.lh-timeline')).not.toBeNull()
    expect(container.querySelectorAll('.lh-timeline__item')).toHaveLength(3)
  })

  it('默认 left 模式无 alternate 修饰类', () => {
    const { container } = render(
      <LhTimeline>
        <LhTimelineItem>一</LhTimelineItem>
      </LhTimeline>,
    )
    expect(container.querySelector('.lh-timeline')?.className).not.toContain(
      'lh-timeline--alternate',
    )
  })

  it('mode="alternate" 输出容器修饰类，奇偶项交替左右', () => {
    const { container } = render(
      <LhTimeline mode="alternate">
        <LhTimelineItem>规划</LhTimelineItem>
        <LhTimelineItem>开发</LhTimelineItem>
        <LhTimelineItem>压测</LhTimelineItem>
      </LhTimeline>,
    )
    expect(container.querySelector('.lh-timeline')?.className).toContain('lh-timeline--alternate')
    const items = container.querySelectorAll('.lh-timeline__item')
    // 0 起偶数在左，奇数在右
    expect(items[0]?.className).not.toContain('lh-timeline__item--right')
    expect(items[1]?.className).toContain('lh-timeline__item--right')
    expect(items[2]?.className).not.toContain('lh-timeline__item--right')
  })

  it('left 模式下所有条目都不带 --right', () => {
    const { container } = render(
      <LhTimeline>
        <LhTimelineItem>一</LhTimelineItem>
        <LhTimelineItem>二</LhTimelineItem>
      </LhTimeline>,
    )
    expect(container.querySelectorAll('.lh-timeline__item--right')).toHaveLength(0)
  })

  it('type 输出语义着色修饰类', () => {
    const { container } = render(
      <LhTimeline>
        <LhTimelineItem type="success">一</LhTimelineItem>
        <LhTimelineItem type="danger">二</LhTimelineItem>
        <LhTimelineItem>三</LhTimelineItem>
      </LhTimeline>,
    )
    const items = container.querySelectorAll('.lh-timeline__item')
    expect(items[0]?.className).toContain('lh-timeline__item--success')
    expect(items[1]?.className).toContain('lh-timeline__item--danger')
    // 无 type 的条目不带着色类（--last 等结构修饰类不受此约束）
    expect(items[2]?.className).not.toContain('lh-timeline__item--success')
    expect(items[2]?.className).not.toContain('lh-timeline__item--danger')
  })

  it('hollow 输出空心修饰类', () => {
    const { container } = render(
      <LhTimeline>
        <LhTimelineItem hollow>未开始</LhTimelineItem>
        <LhTimelineItem>进行中</LhTimelineItem>
      </LhTimeline>,
    )
    const items = container.querySelectorAll('.lh-timeline__item')
    expect(items[0]?.className).toContain('lh-timeline__item--hollow')
    expect(items[1]?.className).not.toContain('lh-timeline__item--hollow')
  })

  it('末项带 --last，其余项不带（连接线隐藏依据）', () => {
    const { container } = render(
      <LhTimeline>
        <LhTimelineItem>一</LhTimelineItem>
        <LhTimelineItem>二</LhTimelineItem>
        <LhTimelineItem>三</LhTimelineItem>
      </LhTimeline>,
    )
    const items = container.querySelectorAll('.lh-timeline__item')
    expect(items[0]?.className).not.toContain('lh-timeline__item--last')
    expect(items[1]?.className).not.toContain('lh-timeline__item--last')
    expect(items[2]?.className).toContain('lh-timeline__item--last')
  })

  it('timestamp 渲染时间戳区，未传时不渲染', () => {
    const { container } = render(
      <LhTimeline>
        <LhTimelineItem timestamp="2026-09-01">一</LhTimelineItem>
        <LhTimelineItem>二</LhTimelineItem>
      </LhTimeline>,
    )
    const items = container.querySelectorAll('.lh-timeline__item')
    expect(items[0]?.querySelector('.lh-timeline__timestamp')).toHaveTextContent('2026-09-01')
    expect(items[1]?.querySelector('.lh-timeline__timestamp')).toBeNull()
  })

  it('内容渲染在 .lh-timeline__content', () => {
    const { container } = render(
      <LhTimeline>
        <LhTimelineItem>立项评审</LhTimelineItem>
      </LhTimeline>,
    )
    expect(container.querySelector('.lh-timeline__content')).toHaveTextContent('立项评审')
  })

  it('dot 自定义内容渲染在装饰圆点内（aria-hidden）', () => {
    const { container } = render(
      <LhTimeline>
        <LhTimelineItem dot={<span className="custom-dot" />}>一</LhTimelineItem>
      </LhTimeline>,
    )
    const dot = container.querySelector('.lh-timeline__dot')
    expect(dot).toHaveAttribute('aria-hidden', 'true')
    expect(dot?.querySelector('.custom-dot')).not.toBeNull()
  })

  it('非 LhTimelineItem 子节点被过滤', () => {
    const { container } = render(
      <LhTimeline>
        <p>说明文字</p>
        <LhTimelineItem>一</LhTimelineItem>
      </LhTimeline>,
    )
    expect(container.querySelectorAll('.lh-timeline__item')).toHaveLength(1)
  })

  it('脱离 LhTimeline 单用按「唯一节点」渲染：--last 兜底、left 模式', () => {
    const { container } = render(<LhTimelineItem timestamp="Q1">独立条目</LhTimelineItem>)
    const item = container.querySelector('.lh-timeline__item')
    expect(item?.className).toContain('lh-timeline__item--last')
    expect(item?.className).not.toContain('lh-timeline__item--right')
    expect(item?.closest('ol')).toBeNull()
  })

  it('sx 落到容器内联样式', () => {
    const { container } = render(
      <LhTimeline sx={{ w: 200 }}>
        <LhTimelineItem>一</LhTimelineItem>
      </LhTimeline>,
    )
    expect(container.querySelector('ol.lh-timeline')).toHaveStyle({ width: '200px' })
  })

  it('ref 转发到 ol 根元素与 li 条目', () => {
    const olRef = createRef<HTMLOListElement>()
    const liRef = createRef<HTMLLIElement>()
    render(
      <LhTimeline ref={olRef}>
        <LhTimelineItem ref={liRef}>一</LhTimelineItem>
      </LhTimeline>,
    )
    expect(olRef.current?.tagName).toBe('OL')
    expect(olRef.current?.className).toContain('lh-timeline')
    expect(liRef.current?.tagName).toBe('LI')
    expect(liRef.current?.className).toContain('lh-timeline__item')
  })
})
