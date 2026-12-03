import { afterEach, describe, expect, it, vi } from 'vitest'
import { render, screen, act } from '@testing-library/react'
import { LhPullRefresh } from '@/components/pull-refresh'

/** jsdom 无布局：overflowY 走 inline style 让 findScrollParent 命中 */
function mockScroller(scrollTop: number): HTMLElement {
  const el = document.createElement('div')
  el.style.overflowY = 'auto'
  Object.defineProperty(el, 'scrollTop', { value: scrollTop, configurable: true })
  document.body.appendChild(el)
  return el
}

/** 派发 touch 事件 */
function touch(el: Element, type: string, clientY: number): void {
  el.dispatchEvent(new TouchEvent(type, { touches: [{ clientY } as Touch], bubbles: true }))
}

describe('LhPullRefresh', () => {
  afterEach(() => {
    vi.restoreAllMocks()
    document.body.innerHTML = ''
  })

  it('渲染根类名与默认提示文案（idle 下拉即可刷新）', () => {
    const { container } = render(<LhPullRefresh />)
    expect(container.firstChild).toHaveClass('lh-pull-refresh')
    expect(screen.getByText('下拉即可刷新')).toBeInTheDocument()
  })

  it('loading 态渲染语言包文案 + 吸附头部高度', () => {
    render(<LhPullRefresh modelValue headHeight={60} />)
    const root = screen.getByText('正在刷新…').closest('.lh-pull-refresh')
    expect(root).toHaveClass('lh-pull-refresh--loading')
    const content = root!.querySelector('.lh-pull-refresh__content') as HTMLElement
    expect(content.style.transform).toBe('translateY(60px)')
  })

  it('下拉过阈值释放：触发 refresh 与 onChange(true)', () => {
    const onChange = vi.fn()
    const onRefresh = vi.fn()
    const scroller = mockScroller(0)
    const { container } = render(
      <LhPullRefresh headHeight={50} onChange={onChange} onRefresh={onRefresh} />,
      { container: scroller },
    )
    const root = container.querySelector('.lh-pull-refresh')!
    act(() => { touch(root, 'touchstart', 200) })
    act(() => { touch(root, 'touchmove', 270) }) // delta 70 > 50
    expect(screen.getByText('释放即可刷新')).toBeInTheDocument()
    act(() => { touch(root, 'touchend', 270) })
    expect(onChange).toHaveBeenCalledWith(true)
    expect(onRefresh).toHaveBeenCalledTimes(1)
  })

  it('未过阈值释放：回弹不触发', () => {
    const onRefresh = vi.fn()
    const scroller = mockScroller(0)
    const { container } = render(<LhPullRefresh headHeight={50} onRefresh={onRefresh} />, { container: scroller })
    const root = container.querySelector('.lh-pull-refresh')!
    act(() => { touch(root, 'touchstart', 200) })
    act(() => { touch(root, 'touchmove', 220) }) // delta 20 < 50
    expect(screen.getByText('下拉即可刷新')).toBeInTheDocument()
    act(() => { touch(root, 'touchend', 220) })
    expect(onRefresh).not.toHaveBeenCalled()
  })

  it('内容未滚到顶（scrollTop>0）：不下拉', () => {
    const onRefresh = vi.fn()
    const scroller = mockScroller(100)
    const { container } = render(<LhPullRefresh onRefresh={onRefresh} />, { container: scroller })
    const root = container.querySelector('.lh-pull-refresh')!
    act(() => { touch(root, 'touchstart', 200) })
    touch(root, 'touchmove', 270)
    touch(root, 'touchend', 270)
    expect(onRefresh).not.toHaveBeenCalled()
  })

  it('禁用：不响应下拉', () => {
    const onRefresh = vi.fn()
    const scroller = mockScroller(0)
    const { container } = render(<LhPullRefresh disabled onRefresh={onRefresh} />, { container: scroller })
    const root = container.querySelector('.lh-pull-refresh')!
    act(() => { touch(root, 'touchstart', 200) })
    touch(root, 'touchmove', 270)
    touch(root, 'touchend', 270)
    expect(onRefresh).not.toHaveBeenCalled()
  })

  it('超阈值位移阻尼收敛（content 平移 < delta）', () => {
    const scroller = mockScroller(0)
    const { container } = render(<LhPullRefresh headHeight={50} />, { container: scroller })
    const root = container.querySelector('.lh-pull-refresh')!
    act(() => { touch(root, 'touchstart', 200) })
    act(() => { touch(root, 'touchmove', 300) }) // delta 100 → dampen 75
    const content = container.querySelector('.lh-pull-refresh__content') as HTMLElement
    expect(content.style.transform).toBe('translateY(75px)')
  })

  it('headSlot 自定义头部 + children 透传', () => {
    render(
      <LhPullRefresh headSlot={<span>自定义头部</span>}>
        <div>自定义内容</div>
      </LhPullRefresh>,
    )
    expect(screen.getByText('自定义头部')).toBeInTheDocument()
    expect(screen.getByText('自定义内容')).toBeInTheDocument()
  })

  it('modelValue true → false：进入 success 短暂提示后复位', () => {
    vi.useFakeTimers()
    const { rerender } = render(<LhPullRefresh modelValue />)
    rerender(<LhPullRefresh modelValue={false} />)
    expect(screen.getByText('刷新成功')).toBeInTheDocument()
    act(() => {
      vi.advanceTimersByTime(500)
    })
    expect(screen.queryByText('刷新成功')).toBeNull()
    vi.useRealTimers()
  })

  it('aria-busy 反映刷新中', () => {
    const { container } = render(<LhPullRefresh />)
    expect(container.firstChild).toHaveAttribute('aria-busy', 'false')
    const { container: loading } = render(<LhPullRefresh modelValue />)
    expect(loading.firstChild).toHaveAttribute('aria-busy', 'true')
  })
})
