import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, fireEvent, act } from '@testing-library/react'
import { LhAnchor } from '@/components/anchor'

/**
 * Anchor 组件测试
 *
 * jsdom 无布局引擎：getBoundingClientRect / scrollIntoView 统一在
 * HTMLElement.prototype 上 mock（ spy 记录调用，rect.top 用每用例的
 * tops 表按元素 id 取值），滚动联动用「改 tops 表 + 派发 scroll 事件」模拟。
 */

/** 组装 DOMRect 形状的普通对象（jsdom 返回值只需字段可读） */
function makeRect(top: number) {
  return {
    top,
    bottom: top,
    left: 0,
    right: 0,
    width: 0,
    height: 0,
    x: 0,
    y: 0,
    toJSON: () => ({}),
  }
}

/** mock getBoundingClientRect：按元素 id 从 tops 表取 top，未知元素回退 0 */
function mockRects(tops: Record<string, number>) {
  return vi
    .spyOn(HTMLElement.prototype, 'getBoundingClientRect')
    .mockImplementation(function (this: HTMLElement) {
      // 未列入 tops 的锚点视为「远在下方未越线」，避免回退 0 被判定为已滚过
    return makeRect(tops[this.id] ?? Number.MAX_SAFE_INTEGER)
    })
}

const ITEMS = [
  { id: 'sec-1', title: '第一节' },
  { id: 'sec-2', title: '第二节', children: [{ id: 'sec-2-1', title: '第二节之一' }] },
  { id: 'sec-3', title: '第三节' },
]
/**
 * 锚点目标元素：联动按 document.getElementById 取元素测 rect，
 * 必须与导航一起渲染（缺失项效果见「id 不存在」用例的 items 构造）
 */
function AnchorSections() {
  return (
    <>
      <div id="sec-1" />
      <div id="sec-2" />
      <div id="sec-2-1" />
      <div id="sec-3" />
    </>
  )
}

describe('LhAnchor', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('渲染 nav.lh-anchor > ul.lh-anchor__list > li > a，href 与扁平化子级一一对应', () => {
    const { container } = render(<LhAnchor items={ITEMS} />)
    expect(container.querySelector('nav.lh-anchor')).not.toBeNull()
    expect(container.querySelector('ul.lh-anchor__list')).not.toBeNull()
    const links = container.querySelectorAll('a.lh-anchor__link')
    // 深度优先扁平化保持文档顺序：sec-1 / sec-2 / sec-2-1 / sec-3
    expect(links).toHaveLength(4)
    expect(links[0]).toHaveAttribute('href', '#sec-1')
    expect(links[2]).toHaveAttribute('href', '#sec-2-1')
    expect(links[2]).toHaveTextContent('第二节之一')
  })

  it('层级缩进类：子级输出 --level-1，顶层为 --level-0', () => {
    const { container } = render(<LhAnchor items={ITEMS} />)
    const links = container.querySelectorAll('a.lh-anchor__link')
    expect(links[0]?.className).toContain('lh-anchor__link--level-0')
    expect(links[2]?.className).toContain('lh-anchor__link--level-1')
  })

  it('nav 带 aria-label（语言包兜底「锚点导航」）', () => {
    const { container } = render(<LhAnchor items={ITEMS} />)
    expect(container.querySelector('nav.lh-anchor')).toHaveAttribute('aria-label', '锚点导航')
  })

  it('direction="horizontal" 输出 lh-anchor--horizontal 修饰类', () => {
    const { container } = render(<LhAnchor items={ITEMS} direction="horizontal" />)
    expect(container.querySelector('nav.lh-anchor')?.className).toContain('lh-anchor--horizontal')
  })

  it('挂载后按测量结果初始化激活项（无目标越线时为首项）并标记 aria-current="location"', () => {
    // 首帧所有 top > offset=0 → resolveActiveAnchor 回退首项
    const rects = mockRects({ 'sec-1': 100, 'sec-2': 300, 'sec-3': 500 })
    const { container } = render(<LhAnchor items={ITEMS} />)
    const links = container.querySelectorAll('a.lh-anchor__link')
    expect(links[0]).toHaveAttribute('aria-current', 'location')
    expect(links[1]?.getAttribute('aria-current')).toBeNull()
    expect(links[0]?.className).toContain('lh-anchor__link--active')
    rects.mockRestore()
  })

  it('滚动联动：最后一个 top <= offset 的锚点成为激活项，onChange 随变化抛出', () => {
    const tops: Record<string, number> = { 'sec-1': 100, 'sec-2': 300, 'sec-3': 500 }
    const rects = mockRects(tops)
    const onChange = vi.fn()
    const { container } = render(<><AnchorSections /><LhAnchor items={ITEMS} onChange={onChange} /></>)

    // 模拟向下滚动：前两节越过阈值线（top <= 0），第三节未越线 → 激活 sec-2
    tops['sec-1'] = -400
    tops['sec-2'] = -200
    tops['sec-3'] = 50
    act(() => {
      window.dispatchEvent(new Event('scroll'))
    })
    const links = container.querySelectorAll('a.lh-anchor__link')
    expect(links[1]).toHaveAttribute('aria-current', 'location')
    expect(links[1]?.className).toContain('lh-anchor__link--active')
    expect(onChange).toHaveBeenCalledWith('sec-2')

    // 继续滚动到第三节越过线 → 激活 sec-3
    // sec-2-1（sec-2 的子锚点）排在 sec-3 之前，须先越线才能推进到 sec-3
    tops['sec-2-1'] = -300
    tops['sec-3'] = -10
    act(() => {
      window.dispatchEvent(new Event('scroll'))
    })
    expect(onChange).toHaveBeenLastCalledWith('sec-3')
    rects.mockRestore()
  })

  it('offset 抬高联动判定线：top <= offset 即越线', () => {
    const tops: Record<string, number> = { 'sec-1': 100, 'sec-2': 120 }
    const rects = mockRects(tops)
    const onChange = vi.fn()
    const { container } = render(<><AnchorSections /><LhAnchor items={ITEMS} offset={150} onChange={onChange} /></>)
    // 两节都 <= 150 → 越线；sec-2-1 / sec-3 未列入 tops（视为未越线）→ 激活 sec-2
    const links = container.querySelectorAll('a.lh-anchor__link')
    expect(links[1]).toHaveAttribute('aria-current', 'location')
    expect(onChange).toHaveBeenCalledWith('sec-2')
    rects.mockRestore()
  })

  it('target 指定滚动容器：在该容器上派发 scroll 才触发联动', () => {
    const tops: Record<string, number> = { 'sec-1': 300, 'sec-2': 500 }
    const rects = mockRects(tops)
    const onChange = vi.fn()
    const { container } = render(
      <>
        <div id="scroll-area" />
        <AnchorSections />
      <LhAnchor items={ITEMS} target="#scroll-area" onChange={onChange} />
      </>,
    )
    // 模拟容器内滚动：两节均越过阈值线，最后越线者为 sec-2
    tops['sec-1'] = -100
    tops['sec-2'] = -50
    // 未挂监听的 window 上派发 scroll 不触发（scroll 监听在 #scroll-area 上）
    act(() => {
      window.dispatchEvent(new Event('scroll'))
    })
    expect(onChange).not.toHaveBeenCalled()
    // 容器上的 scroll 触发联动
    act(() => {
      container.querySelector('#scroll-area')?.dispatchEvent(new Event('scroll'))
    })
    expect(onChange).toHaveBeenCalledWith('sec-2')
    rects.mockRestore()
  })

  it('items 中 id 不存在的项跳过、不参与联动', () => {
    const tops: Record<string, number> = { 'sec-1': 100 }
    const rects = mockRects(tops)
    const items = [
      { id: 'missing', title: '缺失' },
      { id: 'sec-1', title: '第一节' },
    ]
    const onChange = vi.fn()
    render(<><AnchorSections /><LhAnchor items={items} onChange={onChange} /></>)
    tops['sec-1'] = -50
    act(() => {
      window.dispatchEvent(new Event('scroll'))
    })
    // 缺失项不参与：激活项只能是 sec-1
    expect(onChange).toHaveBeenCalledWith('sec-1')
    rects.mockRestore()
  })

  it('点击链接：先抛 onLinkClick 再 scrollIntoView（smooth），激活项立即切换', () => {
    mockRects({ 'sec-1': 100, 'sec-2': 300, 'sec-3': 500 })
    // jsdom 未实现 scrollIntoView，先补桩再 spy（restoreAllMocks 会摘除桩）
    if (!HTMLElement.prototype.scrollIntoView) {
      HTMLElement.prototype.scrollIntoView = () => {}
    }
    const scrollIntoView = vi
      .spyOn(HTMLElement.prototype, 'scrollIntoView')
      .mockImplementation(() => {})
    const onLinkClick = vi.fn()
    const onChange = vi.fn()
    const { container } = render(
      <>
        {/* 点击目标必须真实存在于文档：scrollToAnchor 按 getElementById 找元素 */}
        <div id="sec-1" />
        <div id="sec-2" />
        <div id="sec-3" />
        <LhAnchor items={ITEMS} onLinkClick={onLinkClick} onChange={onChange} />
      </>,
    )
    const links = container.querySelectorAll('a.lh-anchor__link')
    fireEvent.click(links[1])
    expect(onLinkClick).toHaveBeenCalledTimes(1)
    expect(onLinkClick.mock.calls[0][1]).toBe('sec-2')
    // preventDefault：原生跳转被接管
    expect(onLinkClick.mock.calls[0][0].defaultPrevented).toBe(true)
    expect(scrollIntoView).toHaveBeenCalledWith({ behavior: 'smooth', block: 'start' })
    // 点击后激活项立即切换（不等滚动事件）
    expect(links[1]).toHaveAttribute('aria-current', 'location')
    expect(onChange).toHaveBeenCalledWith('sec-2')
  })

  it('smooth=false 时点击降级为 behavior: auto', () => {
    mockRects({ 'sec-1': 100, 'sec-2': 300 })
    // jsdom 未实现 scrollIntoView，先补桩再 spy（restoreAllMocks 会摘除桩）
    if (!HTMLElement.prototype.scrollIntoView) {
      HTMLElement.prototype.scrollIntoView = () => {}
    }
    const scrollIntoView = vi
      .spyOn(HTMLElement.prototype, 'scrollIntoView')
      .mockImplementation(() => {})
    const { container } = render(
      <>
        <div id="sec-1" />
        <div id="sec-2" />
        <div id="sec-3" />
        <LhAnchor items={ITEMS} smooth={false} />
      </>,
    )
    fireEvent.click(container.querySelectorAll('a.lh-anchor__link')[1])
    expect(scrollIntoView).toHaveBeenCalledWith({ behavior: 'auto', block: 'start' })
  })

  it('卸载后移除 scroll 与 resize 监听（cleanup 完整）', () => {
    mockRects({ 'sec-1': 100 })
    // jsdom 的 window 有自身 removeEventListener（不经 EventTarget.prototype），spy 挂 window 才抓得到
    const removeEventListener = vi.spyOn(window, 'removeEventListener')
    const onChange = vi.fn()
    const { unmount } = render(<LhAnchor items={ITEMS} onChange={onChange} />)
    unmount()
    // window 上的 scroll 与 resize 监听都被摘除
    const removed = removeEventListener.mock.calls.map((call) => call[0])
    expect(removed).toContain('scroll')
    expect(removed).toContain('resize')
  })

  it('sx 快速布局属性透传为 nav 内联样式', () => {
    mockRects({})
    const { container } = render(<LhAnchor items={ITEMS} sx={{ w: 200 }} />)
    expect(container.querySelector('nav.lh-anchor')?.getAttribute('style')).toContain(
      'width: 200px',
    )
  })
})
