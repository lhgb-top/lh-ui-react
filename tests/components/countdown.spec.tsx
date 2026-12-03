import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, act } from '@testing-library/react'
import { LhCountdown } from '../../src/components/countdown'
import type { LhCountdownInstance } from '../../src/components/countdown'

describe('LhCountdown', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
  })

  it('渲染根类名与 role=timer 可达名称', () => {
    render(<LhCountdown value={65_000} />)
    const root = screen.getByRole('timer')
    expect(root).toHaveClass('lh-countdown')
    expect(root).toHaveAttribute('aria-label')
    expect(root.className).not.toContain('lh-countdown--disabled')
  })

  it('受控直显：渲染 HH:mm:ss 各段（__value / __sep）', () => {
    // 1 小时 1 分 5 秒
    render(<LhCountdown value={3_665_000} />)
    const values = document.querySelectorAll('.lh-countdown__value')
    expect(Array.from(values).map((v) => v.textContent)).toEqual(['01', '01', '05'])
    const seps = document.querySelectorAll('.lh-countdown__sep')
    expect(Array.from(seps).map((v) => v.textContent)).toEqual([':', ':'])
  })

  it('受控模式不自驱动（时间推进不产生 onChange）', () => {
    const onChange = vi.fn()
    const { rerender } = render(<LhCountdown value={10_000} onChange={onChange} />)
    act(() => {
      vi.advanceTimersByTime(2_000)
    })
    expect(onChange).not.toHaveBeenCalled()
    // 外部推进 value 后显示同步
    rerender(<LhCountdown value={8_000} onChange={onChange} />)
    const values = document.querySelectorAll('.lh-countdown__value')
    expect(values[2].textContent).toBe('08')
  })

  it('非受控自走：time 起步逐秒递减，归零触发 onFinish', () => {
    const onChange = vi.fn()
    const onFinish = vi.fn()
    render(<LhCountdown time={2_000} onChange={onChange} onFinish={onFinish} />)
    act(() => {
      vi.advanceTimersByTime(1_000)
    })
    expect(onChange).toHaveBeenCalled()
    act(() => {
      vi.advanceTimersByTime(1_500)
    })
    expect(onFinish).toHaveBeenCalledTimes(1)
  })

  it('ref 句柄：autoStart=false 不自走，start() 后起算；pause 暂停', () => {
    const onChange = vi.fn()
    const ref = { current: null as LhCountdownInstance | null }
    render(<LhCountdown ref={ref} time={60_000} autoStart={false} onChange={onChange} />)
    act(() => {
      vi.advanceTimersByTime(2_000)
    })
    expect(onChange).not.toHaveBeenCalled()
    act(() => {
      ref.current?.start()
      vi.advanceTimersByTime(1_000)
    })
    expect(onChange).toHaveBeenCalled()
    const afterStart = onChange.mock.calls.at(-1)![0] as number
    act(() => {
      ref.current?.pause()
      vi.advanceTimersByTime(10_000)
    })
    expect(onChange.mock.calls.at(-1)![0] as number).toBe(afterStart)
  })

  it('自定义格式：DD 天 + 毫秒段', () => {
    // 1 天 0 小时 0 分 1 秒 500 毫秒
    render(<LhCountdown value={86_401_500} format="DD天HH:mm:ss.S" />)
    const values = Array.from(document.querySelectorAll('.lh-countdown__value')).map(
      (v) => v.textContent,
    )
    expect(values).toEqual(['01', '00', '00', '01', '500'])
    expect(document.querySelector('.lh-countdown__sep')!.textContent).toBe('天')
  })

  it('disabled 灰化类', () => {
    render(<LhCountdown value={1_000} disabled />)
    expect(screen.getByRole('timer').className).toContain('lh-countdown--disabled')
  })
})
