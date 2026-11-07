import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { LhSlider } from '../../src/components/slider'

/** 第 index 个 thumb（0 起） */
function thumb(index: number): HTMLElement {
  return screen.getAllByRole('slider')[index]
}

/** 给轨道注入布局矩形（jsdom 无布局，拖拽按矩形换算百分比） */
function mockTrackRect(width = 100): void {
  const track = document.querySelector('.lh-slider__track') as HTMLElement
  Object.defineProperty(track, 'getBoundingClientRect', {
    value: () => ({
      left: 0,
      top: 0,
      right: width,
      bottom: 10,
      width,
      height: 10,
      x: 0,
      y: 0,
      toJSON: () => ({}),
    }),
    configurable: true,
  })
}

describe('LhSlider', () => {
  it('渲染根类 + 轨道 + 进度条 + 单个 role=slider thumb', () => {
    render(<LhSlider value={30} />)
    const root = document.querySelector('.lh-slider') as HTMLElement
    expect(root).toHaveClass('lh-slider', 'lh-slider--medium')
    expect(document.querySelector('.lh-slider__track')).not.toBeNull()
    expect(document.querySelector('.lh-slider__bar')).not.toBeNull()
    expect(screen.getAllByRole('slider')).toHaveLength(1)
    expect(thumb(0).querySelector('.lh-slider__button')).not.toBeNull()
  })

  it('受控值 50：进度条与 thumb 定位在 50%，aria 三件套齐备', () => {
    render(<LhSlider value={50} min={0} max={100} />)
    const bar = document.querySelector('.lh-slider__bar') as HTMLElement
    expect(bar.style.width).toBe('50%')
    expect(thumb(0).style.left).toBe('50%')
    expect(thumb(0)).toHaveAttribute('aria-valuemin', '0')
    expect(thumb(0)).toHaveAttribute('aria-valuemax', '100')
    expect(thumb(0)).toHaveAttribute('aria-valuenow', '50')
    expect(thumb(0)).toHaveAttribute('aria-valuetext', '50')
    expect(thumb(0)).toHaveAttribute('aria-orientation', 'horizontal')
  })

  it('缺省值：单滑块落 min，range 落 [min, 中点]', () => {
    render(
      <div>
        <LhSlider />
        <LhSlider range />
      </div>,
    )
    const thumbs = screen.getAllByRole('slider')
    expect(thumbs[0]).toHaveAttribute('aria-valuenow', '0')
    expect(thumbs[1]).toHaveAttribute('aria-valuenow', '0')
    expect(thumbs[2]).toHaveAttribute('aria-valuenow', '50')
  })

  it('range 模式：两个 thumb，进度条填两端之间', () => {
    render(<LhSlider value={[20, 60]} range />)
    expect(screen.getAllByRole('slider')).toHaveLength(2)
    expect(thumb(0)).toHaveAttribute('aria-valuenow', '20')
    expect(thumb(1)).toHaveAttribute('aria-valuenow', '60')
    const bar = document.querySelector('.lh-slider__bar') as HTMLElement
    expect(bar.style.left).toBe('20%')
    expect(bar.style.width).toBe('40%')
  })

  it('键盘：ArrowRight / ArrowLeft 按 step 步进', () => {
    const onChange = vi.fn()
    render(<LhSlider defaultValue={10} onChange={onChange} />)
    fireEvent.keyDown(thumb(0), { key: 'ArrowRight' })
    expect(onChange).toHaveBeenLastCalledWith(11)
    fireEvent.keyDown(thumb(0), { key: 'ArrowLeft' })
    expect(onChange).toHaveBeenLastCalledWith(10)
  })

  it('键盘：ArrowUp / ArrowDown 同向步进，step 对齐步长', () => {
    const onChange = vi.fn()
    render(<LhSlider defaultValue={10} step={5} onChange={onChange} />)
    fireEvent.keyDown(thumb(0), { key: 'ArrowUp' })
    expect(onChange).toHaveBeenLastCalledWith(15)
    fireEvent.keyDown(thumb(0), { key: 'ArrowDown' })
    expect(onChange).toHaveBeenLastCalledWith(10)
  })

  it('键盘：PageUp / PageDown 大步进（量程 1/10），Home / End 直达极值', () => {
    const onChange = vi.fn()
    render(<LhSlider defaultValue={50} onChange={onChange} />)
    fireEvent.keyDown(thumb(0), { key: 'PageUp' })
    expect(onChange).toHaveBeenLastCalledWith(60)
    fireEvent.keyDown(thumb(0), { key: 'PageDown' })
    expect(onChange).toHaveBeenLastCalledWith(50)
    fireEvent.keyDown(thumb(0), { key: 'Home' })
    expect(onChange).toHaveBeenLastCalledWith(0)
    fireEvent.keyDown(thumb(0), { key: 'End' })
    expect(onChange).toHaveBeenLastCalledWith(100)
  })

  it('键盘：方向键在边界钳制，非导航键不拦截也不触发', () => {
    const onChange = vi.fn()
    render(<LhSlider defaultValue={100} onChange={onChange} />)
    fireEvent.keyDown(thumb(0), { key: 'ArrowRight' })
    expect(onChange).not.toHaveBeenCalled()
    fireEvent.keyDown(thumb(0), { key: 'Tab' })
    expect(onChange).not.toHaveBeenCalled()
  })

  it('键盘：非受控模式下 aria-valuenow 随按键迁移', () => {
    render(<LhSlider defaultValue={10} />)
    fireEvent.keyDown(thumb(0), { key: 'ArrowRight' })
    expect(thumb(0)).toHaveAttribute('aria-valuenow', '11')
  })

  it('range 键盘：本端钳在其活动范围内，不越过另一端', () => {
    const onChange = vi.fn()
    render(<LhSlider value={[20, 60]} range onChange={onChange} />)
    fireEvent.keyDown(thumb(0), { key: 'End' })
    expect(onChange).toHaveBeenLastCalledWith([60, 60])
    fireEvent.keyDown(thumb(1), { key: 'Home' })
    expect(onChange).toHaveBeenLastCalledWith([20, 20])
  })

  it('disabled：根挂 --disabled、thumb 不可 Tab、键盘不响应', () => {
    const onChange = vi.fn()
    render(<LhSlider defaultValue={30} disabled onChange={onChange} />)
    const root = document.querySelector('.lh-slider') as HTMLElement
    expect(root).toHaveClass('lh-slider--disabled')
    expect(thumb(0)).toHaveAttribute('tabindex', '-1')
    fireEvent.keyDown(thumb(0), { key: 'ArrowRight' })
    expect(onChange).not.toHaveBeenCalled()
  })

  it('size 修饰类：small / large', () => {
    const { unmount } = render(<LhSlider size="small" />)
    expect(document.querySelector('.lh-slider')).toHaveClass('lh-slider--small')
    unmount()
    render(<LhSlider size="large" />)
    expect(document.querySelector('.lh-slider')).toHaveClass('lh-slider--large')
  })

  it('marks：按值域定位渲染刻度文案', () => {
    render(<LhSlider defaultValue={50} marks={{ 0: '低', 100: '高' }} />)
    const marks = Array.from(document.querySelectorAll('.lh-slider__mark')) as HTMLElement[]
    expect(marks).toHaveLength(2)
    expect(marks[0]).toHaveTextContent('低')
    expect(marks[0].style.left).toBe('0%')
    expect(marks[1]).toHaveTextContent('高')
    expect(marks[1].style.left).toBe('100%')
  })

  it('showInput：显示当前值文本（range 输出二元组）', () => {
    const { rerender } = render(<LhSlider value={30} showInput />)
    expect(document.querySelector('.lh-slider__input-text')).toHaveTextContent('30')
    rerender(<LhSlider value={[20, 60]} range showInput />)
    expect(document.querySelector('.lh-slider__input-text')).toHaveTextContent('[20, 60]')
  })

  it('拖拽（Pointer Events）：移动更新值，抬起提交 onChange', () => {
    const onChange = vi.fn()
    render(<LhSlider value={30} onChange={onChange} />)
    mockTrackRect(100)

    fireEvent.pointerDown(thumb(0))
    // 拖拽中受控 props 未回流，thumb 仍跟随指针（拖拽临时值渲染）
    fireEvent.pointerMove(document, { clientX: 80 })
    expect(thumb(0)).toHaveAttribute('aria-valuenow', '80')
    expect(onChange).not.toHaveBeenCalled()
    fireEvent.pointerUp(document)
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange).toHaveBeenCalledWith(80)
  })

  it('拖拽：按指针位置取最近 step 刻度（step=10 时 84 → 80）', () => {
    const onChange = vi.fn()
    render(<LhSlider value={0} step={10} onChange={onChange} />)
    mockTrackRect(100)

    fireEvent.pointerDown(thumb(0))
    fireEvent.pointerMove(document, { clientX: 84 })
    fireEvent.pointerUp(document)
    expect(onChange).toHaveBeenCalledWith(80)
  })

  it('range 拖拽：thumb0 越过 thumb1 时交换两端', () => {
    const onChange = vi.fn()
    render(<LhSlider value={[20, 60]} range onChange={onChange} />)
    mockTrackRect(100)

    fireEvent.pointerDown(thumb(0))
    fireEvent.pointerMove(document, { clientX: 80 })
    fireEvent.pointerUp(document)
    expect(onChange).toHaveBeenCalledWith([60, 20])
  })
})
