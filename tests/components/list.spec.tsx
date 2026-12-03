import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { StrictMode } from 'react'
import { render, screen, act } from '@testing-library/react'
import { LhList } from '@/components/list'

/**
 * jsdom 无布局引擎：容器度量（scrollTop / clientHeight / scrollHeight）全部用
 * defineProperty 覆写；容器内滚动通过 inline style overflowY 让 findScrollParent
 * 命中（jsdom 的 getComputedStyle 会级联 inline style）。rAF 由 fake timers 驱动。
 */

/** 把元素 mock 成指定度量的滚动容器（findScrollParent 可命中 + 触底数学可断言） */
function mockScroller(el: HTMLElement, rects: { scrollTop: number; clientHeight: number; scrollHeight: number }) {
  el.style.overflowY = 'auto'
  for (const key of ['scrollTop', 'clientHeight', 'scrollHeight'] as const) {
    Object.defineProperty(el, key, { value: rects[key], configurable: true })
  }
}

/**
 * window 兜底场景的文档度量：jsdom 无布局引擎，文档 scrollHeight 恒 0，
 * 而 core 对 scrollHeight <= 0 保守判「不触底」——覆写成正常文档高度。
 */
function mockDocumentScrollHeight(value: number) {
  const doc = document.scrollingElement ?? document.documentElement
  Object.defineProperty(doc, 'scrollHeight', { value, configurable: true })
}

describe('LhList', () => {
  beforeEach(() => {
    // rAF 也要 fake：检查统一走 rAF 排队（默认 toFake 不含 requestAnimationFrame）
    vi.useFakeTimers({
      toFake: ['setTimeout', 'clearTimeout', 'setInterval', 'clearInterval', 'requestAnimationFrame', 'cancelAnimationFrame'],
    })
  })
  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('渲染根类名与 aria（loading 时 aria-busy=true）', () => {
    const { rerender } = render(<LhList ariaLabel="订单列表" />)
    const root = screen.getByLabelText('订单列表')
    expect(root).toHaveClass('lh-list')
    expect(root.getAttribute('aria-busy')).toBe('false')
    rerender(<LhList ariaLabel="订单列表" loading />)
    expect(root.getAttribute('aria-busy')).toBe('true')
    expect(root).toHaveClass('lh-list--loading')
  })

  it('loading 态渲染 Spinner footer；loadingSlot 可覆盖', () => {
    const { container } = render(<LhList loading />)
    expect(container.querySelectorAll('.lh-list__footer')).toHaveLength(1)
    expect(container.querySelector('.lh-spinner')).not.toBeNull()
    const { container: c2 } = render(<LhList loading loadingSlot={<em>拼命加载</em>} />)
    expect(c2.querySelector('.lh-list__footer')?.textContent).toBe('拼命加载')
    expect(c2.querySelector('.lh-spinner')).toBeNull()
  })

  it('finished 态渲染语言包文案；finishedSlot 可覆盖', () => {
    const { container } = render(<LhList finished />)
    expect(container.querySelector('.lh-list__footer')?.textContent).toBe('没有更多了')
    const { container: c2 } = render(<LhList finished finishedSlot={<span>到底啦</span>} />)
    expect(c2.querySelector('.lh-list__footer')?.textContent).toBe('到底啦')
  })

  it('error 态渲染重试入口，点击回写 onErrorChange(false) 并重发 onLoad', () => {
    const onLoad = vi.fn()
    const onErrorChange = vi.fn()
    const { container } = render(<LhList error onLoad={onLoad} onErrorChange={onErrorChange} />)
    expect(container.querySelector('.lh-list__error')?.textContent).toBe('加载失败，点击重试')
    container.querySelector('.lh-list__error')!.dispatchEvent(new MouseEvent('click', { bubbles: true }))
    expect(onErrorChange).toHaveBeenCalledWith(false)
    expect(onLoad).toHaveBeenCalledTimes(1)
  })

  it('finished 且无内容时渲染 emptyText；有内容不渲染（emptySlot 可覆盖）', () => {
    const { container } = render(
      <LhList finished emptyText="暂无订单">
        <div>订单 1</div>
      </LhList>,
    )
    expect(container.querySelector('.lh-list__empty')).toBeNull()
    const { container: c2 } = render(<LhList finished emptyText="暂无订单" />)
    expect(c2.querySelector('.lh-list__empty')?.textContent).toBe('暂无订单')
    const { container: c3 } = render(
      <LhList finished emptyText="暂无订单" emptySlot={<b>自定义空态</b>} />,
    )
    expect(c3.querySelector('.lh-list__empty')?.textContent).toBe('自定义空态')
  })

  it('容器内滚动触底（含 offset 提前量）触发 onLoad；loading 态不重入', () => {
    const onLoad = vi.fn()
    const { container, rerender } = render(
      <div>
        <LhList onLoad={onLoad}>
          <div>订单 1</div>
        </LhList>
      </div>,
    )
    const list = container.querySelector('.lh-list') as HTMLElement
    const scroller = list.parentElement as HTMLElement
    // 距底 60px：< 默认 offset 100 → 触发
    mockScroller(scroller, { scrollTop: 140, clientHeight: 400, scrollHeight: 600 })
    act(() => {
      scroller.dispatchEvent(new Event('scroll'))
      vi.advanceTimersByTime(16)
    })
    expect(onLoad).toHaveBeenCalledTimes(1)
    // loading 中不重入
    rerender(
      <div>
        <LhList loading onLoad={onLoad}>
          <div>订单 1</div>
        </LhList>
      </div>,
    )
    act(() => {
      scroller.dispatchEvent(new Event('scroll'))
      vi.advanceTimersByTime(16)
    })
    expect(onLoad).toHaveBeenCalledTimes(1)
  })

  it('未触底不触发；offset 加大后触发', () => {
    const onLoad = vi.fn()
    const { container, rerender } = render(
      <div>
        <LhList offset={0} onLoad={onLoad}>
          <div>订单 1</div>
        </LhList>
      </div>,
    )
    const list = container.querySelector('.lh-list') as HTMLElement
    const scroller = list.parentElement as HTMLElement
    // 距底 60px：offset 0 → 不触发
    mockScroller(scroller, { scrollTop: 140, clientHeight: 400, scrollHeight: 600 })
    act(() => {
      scroller.dispatchEvent(new Event('scroll'))
      vi.advanceTimersByTime(16)
    })
    expect(onLoad).not.toHaveBeenCalled()
    // offset 提到 120 → 触发
    rerender(
      <div>
        <LhList offset={120} onLoad={onLoad}>
          <div>订单 1</div>
        </LhList>
      </div>,
    )
    act(() => {
      scroller.dispatchEvent(new Event('scroll'))
      vi.advanceTimersByTime(16)
    })
    expect(onLoad).toHaveBeenCalledTimes(1)
  })

  it('immediateCheck：挂载（window 兜底，mock 文档高度）即触发一次 load', () => {
    mockDocumentScrollHeight(600)
    const onLoad = vi.fn()
    render(<LhList immediateCheck onLoad={onLoad} />)
    act(() => {
      vi.advanceTimersByTime(16)
    })
    // 768（innerHeight）+ 0 >= 600 - 100 → 触底
    expect(onLoad).toHaveBeenCalledTimes(1)
  })

  it('immediateCheck={false}：挂载不触发 load', () => {
    mockDocumentScrollHeight(600)
    const onLoad = vi.fn()
    render(<LhList immediateCheck={false} onLoad={onLoad} />)
    act(() => {
      vi.advanceTimersByTime(32)
    })
    expect(onLoad).not.toHaveBeenCalled()
  })

  it('StrictMode 下挂载立即检查合并为单次 load（rAF 去重）', () => {
    mockDocumentScrollHeight(600)
    const onLoad = vi.fn()
    render(
      <StrictMode>
        <LhList immediateCheck onLoad={onLoad} />
      </StrictMode>,
    )
    act(() => {
      vi.advanceTimersByTime(16)
    })
    expect(onLoad).toHaveBeenCalledTimes(1)
  })

  it('loading 结束（error 清零）后补检查：数据未满一屏场景补发 load', () => {
    const onLoad = vi.fn()
    const { rerender } = render(
      <div>
        <LhList loading onLoad={onLoad}>
          <div>订单 1</div>
        </LhList>
      </div>,
    )
    const scroller = (document.querySelector('.lh-list') as HTMLElement)
      .parentElement as HTMLElement
    mockScroller(scroller, { scrollTop: 140, clientHeight: 400, scrollHeight: 600 })
    act(() => {
      vi.advanceTimersByTime(16)
    })
    expect(onLoad).not.toHaveBeenCalled()
    // loading 结束 → watch 语义补查（触底 + idle）→ 发 load
    rerender(
      <div>
        <LhList onLoad={onLoad}>
          <div>订单 1</div>
        </LhList>
      </div>,
    )
    act(() => {
      vi.advanceTimersByTime(16)
    })
    expect(onLoad).toHaveBeenCalledTimes(1)
  })

  it('sx 快速布局写入根元素 style', () => {
    const { container } = render(<LhList sx={{ p: 1 }} />)
    expect((container.querySelector('.lh-list') as HTMLElement).getAttribute('style')).toBe(
      'padding: 8px;',
    )
  })
})
