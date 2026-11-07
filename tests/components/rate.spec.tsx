import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { LhRate } from '../../src/components/rate'

/** 星按钮按星序（1 起）取用，避免依赖 locale 的 aria 文案 */
function star(index: number): HTMLElement {
  return screen.getAllByRole('radio')[index - 1]
}

describe('LhRate', () => {
  it('渲染 radiogroup + max 颗星按钮（默认 5）', () => {
    render(<LhRate />)
    expect(screen.getByRole('radiogroup')).toHaveClass('lh-rate')
    expect(screen.getAllByRole('radio')).toHaveLength(5)
    expect(star(1)).toHaveClass('lh-rate__star')
  })

  it('max 自定义星数', () => {
    render(<LhRate max={10} />)
    expect(screen.getAllByRole('radio')).toHaveLength(10)
  })

  it('value=3 时前 3 星 --full、其余 --empty', () => {
    render(<LhRate value={3} />)
    expect(star(1)).toHaveClass('lh-rate__star--full')
    expect(star(3)).toHaveClass('lh-rate__star--full')
    expect(star(4)).toHaveClass('lh-rate__star--empty')
  })

  it('allowHalf：3.5 时第 4 星 --half', () => {
    render(<LhRate value={3.5} allowHalf />)
    expect(star(3)).toHaveClass('lh-rate__star--full')
    expect(star(4)).toHaveClass('lh-rate__star--half')
    expect(star(5)).toHaveClass('lh-rate__star--empty')
  })

  it('受控模式：点击第 i 星 onChange 收到 i', () => {
    const onChange = vi.fn()
    render(<LhRate value={3} onChange={onChange} />)
    fireEvent.click(star(5))
    expect(onChange).toHaveBeenCalledWith(5)
  })

  it('受控模式：点击当前星不重复触发 onChange', () => {
    const onChange = vi.fn()
    render(<LhRate value={3} onChange={onChange} />)
    fireEvent.click(star(3))
    expect(onChange).not.toHaveBeenCalled()
  })

  it('非受控模式：defaultValue 起步，点击后 aria-checked 迁移', () => {
    const onChange = vi.fn()
    render(<LhRate defaultValue={2} onChange={onChange} />)
    expect(star(2)).toHaveAttribute('aria-checked', 'true')
    fireEvent.click(star(4))
    expect(onChange).toHaveBeenCalledWith(4)
    expect(star(2)).toHaveAttribute('aria-checked', 'false')
    expect(star(4)).toHaveAttribute('aria-checked', 'true')
  })

  it('disabled：按钮禁用、不触发 onChange、根挂 --disabled', () => {
    const onChange = vi.fn()
    render(<LhRate value={3} disabled onChange={onChange} />)
    expect(screen.getByRole('radiogroup')).toHaveClass('lh-rate--disabled')
    expect(star(1)).toBeDisabled()
    fireEvent.click(star(2))
    expect(onChange).not.toHaveBeenCalled()
  })

  it('character 自定义评分符号', () => {
    render(<LhRate character="茶" />)
    expect(screen.getAllByRole('radio')[0]).toHaveTextContent('茶')
  })

  it('roving tabindex：当前星可 Tab 进入，value=0 时首星兜底', () => {
    const { rerender } = render(<LhRate value={3} />)
    expect(star(3)).toHaveAttribute('tabindex', '0')
    expect(star(2)).toHaveAttribute('tabindex', '-1')
    expect(star(4)).toHaveAttribute('tabindex', '-1')

    rerender(<LhRate value={0} />)
    expect(star(1)).toHaveAttribute('tabindex', '0')
  })

  it('键盘：ArrowRight / ArrowLeft 增减 1', () => {
    const onChange = vi.fn()
    render(<LhRate defaultValue={1} onChange={onChange} />)
    const group = screen.getByRole('radiogroup')
    fireEvent.keyDown(group, { key: 'ArrowRight' })
    expect(onChange).toHaveBeenLastCalledWith(2)
    fireEvent.keyDown(group, { key: 'ArrowLeft' })
    expect(onChange).toHaveBeenLastCalledWith(1)
  })

  it('键盘：allowHalf 按 0.5 步进', () => {
    const onChange = vi.fn()
    render(<LhRate defaultValue={3} allowHalf onChange={onChange} />)
    fireEvent.keyDown(screen.getByRole('radiogroup'), { key: 'ArrowRight' })
    expect(onChange).toHaveBeenLastCalledWith(3.5)
    fireEvent.keyDown(screen.getByRole('radiogroup'), { key: 'ArrowLeft' })
    expect(onChange).toHaveBeenLastCalledWith(3)
  })

  it('键盘：ArrowUp / ArrowDown 同向步进，Home 归零、End 打满', () => {
    const onChange = vi.fn()
    render(<LhRate defaultValue={2} onChange={onChange} />)
    const group = screen.getByRole('radiogroup')
    fireEvent.keyDown(group, { key: 'ArrowUp' })
    expect(onChange).toHaveBeenLastCalledWith(3)
    fireEvent.keyDown(group, { key: 'Home' })
    expect(onChange).toHaveBeenLastCalledWith(0)
    fireEvent.keyDown(group, { key: 'End' })
    expect(onChange).toHaveBeenLastCalledWith(5)
  })

  it('禁用态不响应键盘', () => {
    const onChange = vi.fn()
    render(<LhRate defaultValue={2} disabled onChange={onChange} />)
    fireEvent.keyDown(screen.getByRole('radiogroup'), { key: 'ArrowRight' })
    expect(onChange).not.toHaveBeenCalled()
  })

  it('readonly：role=img + 无按钮 + 星标 --static', () => {
    render(<LhRate value={3.5} readonly allowHalf />)
    const root = screen.getByRole('img')
    expect(root).toHaveClass('lh-rate--readonly')
    expect(root).toHaveAttribute('aria-label', expect.stringContaining('3.5'))
    expect(screen.queryAllByRole('radio')).toHaveLength(0)
    const staticStar = root.querySelectorAll('.lh-rate__star')[3]
    expect(staticStar).toHaveClass('lh-rate__star--static')
    expect(staticStar).toHaveClass('lh-rate__star--half')
  })

  it('showScore：输出分数文本，scoreTemplate 可覆盖', () => {
    const { rerender } = render(<LhRate value={3.5} readonly showScore />)
    expect(screen.getByRole('img')).toHaveTextContent('3.5')

    rerender(<LhRate value={3.5} readonly showScore scoreTemplate="评分 {n} 分" />)
    expect(screen.getByRole('img')).toHaveTextContent('评分 3.5 分')
  })
})
