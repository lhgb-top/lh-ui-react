import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, fireEvent, act } from '@testing-library/react'
import { LhCarousel } from '../../src/components/carousel'
import type { LhCarouselInstance } from '../../src/components/carousel'

const PAGES = [
  <div key="0">水墨</div>,
  <div key="1">丹青</div>,
  <div key="2">工笔</div>,
]

describe('LhCarousel', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('渲染根类名（指示器形态/位置）与 aria 播报', () => {
    render(<LhCarousel items={PAGES} ariaLabel="画卷" />)
    const root = screen.getByRole('region')
    expect(root).toHaveClass('lh-carousel')
    expect(root).toHaveClass('lh-carousel--indicator-dots')
    expect(root).toHaveAttribute('aria-label', '画卷')
  })

  it('items 计页：渲染 3 页与 3 个指示点', () => {
    render(<LhCarousel items={PAGES} />)
    expect(document.querySelectorAll('.lh-carousel__page')).toHaveLength(3)
    expect(document.querySelectorAll('.lh-carousel__dot')).toHaveLength(3)
    expect(document.querySelectorAll('.lh-carousel__page')[0].getAttribute('aria-hidden')).toBeNull()
    expect(document.querySelectorAll('.lh-carousel__page')[1].getAttribute('aria-hidden')).toBe(
      'true',
    )
  })

  it('非 loop：末页 next 不再切换；首页 prev 不变', () => {
    const onChange = vi.fn()
    const ref = { current: null as LhCarouselInstance | null }
    render(<LhCarousel ref={ref} items={PAGES} loop={false} onChange={onChange} />)
    act(() => ref.current?.next())
    expect(onChange).toHaveBeenLastCalledWith(1)
    act(() => ref.current?.next())
    expect(onChange).toHaveBeenLastCalledWith(2)
    // 已到末页（3 页），next 不再发 change
    act(() => ref.current?.next())
    expect(onChange).toHaveBeenCalledTimes(2)
    act(() => ref.current?.prev())
    expect(onChange).toHaveBeenLastCalledWith(1)
    act(() => ref.current?.prev())
    expect(onChange).toHaveBeenLastCalledWith(0)
    act(() => ref.current?.prev())
    expect(onChange).toHaveBeenCalledTimes(4)
  })

  it('拖拽手势：pointer 位移超阈值翻页（clientWidth 兜底 height）', () => {
    const onChange = vi.fn()
    render(<LhCarousel items={PAGES} loop={false} height={300} onChange={onChange} />)
    const root = screen.getByRole('region')
    // jsdom 无 PointerEvent：用 MouseEvent 透传 clientX（pointerId 缺省一致）
    const fire = (type: string, clientX: number) =>
      root.dispatchEvent(new MouseEvent(type, { bubbles: true, clientX } as MouseEventInit))
    fire('pointerdown', 200)
    fire('pointermove', 100)
    fire('pointerup', 100)
    expect(onChange).toHaveBeenLastCalledWith(1)
  })

  it('自动轮播：autoplay 到点推进并在末页（非 loop）停止', () => {
    const onChange = vi.fn()
    render(<LhCarousel items={PAGES} loop={false} autoplay={100} onChange={onChange} />)
    act(() => {
      vi.advanceTimersByTime(120)
    })
    expect(onChange).toHaveBeenLastCalledWith(1)
    // 继续推进到末页后自停：页序 1→2 共两次 change
    act(() => {
      vi.advanceTimersByTime(200)
    })
    expect(onChange).toHaveBeenLastCalledWith(2)
    expect(onChange).toHaveBeenCalledTimes(2)
  })

  it('受控 value：外部推进当前页', () => {
    const { rerender } = render(<LhCarousel items={PAGES} value={0} />)
    rerender(<LhCarousel items={PAGES} value={2} />)
    const pages = document.querySelectorAll('.lh-carousel__page')
    expect(pages[2].getAttribute('aria-hidden')).toBeNull()
    expect(pages[0].getAttribute('aria-hidden')).toBe('true')
  })

  it('指示器点击跳页', () => {
    const onChange = vi.fn()
    render(<LhCarousel items={PAGES} onChange={onChange} />)
    const dots = document.querySelectorAll<HTMLButtonElement>('.lh-carousel__dot')
    fireEvent.click(dots[1])
    expect(onChange).toHaveBeenLastCalledWith(1)
    expect(dots[1].className).toContain('lh-carousel__dot--active')
  })

  it('disabled 灰化类且手势不翻页', () => {
    const onChange = vi.fn()
    render(<LhCarousel items={PAGES} disabled onChange={onChange} />)
    const root = screen.getByRole('region')
    expect(root.className).toContain('lh-carousel--disabled')
    const fire = (type: string, clientX: number) =>
      root.dispatchEvent(new MouseEvent(type, { bubbles: true, clientX } as MouseEventInit))
    fire('pointerdown', 200)
    fire('pointermove', 0)
    fire('pointerup', 0)
    expect(onChange).not.toHaveBeenCalled()
  })
})
