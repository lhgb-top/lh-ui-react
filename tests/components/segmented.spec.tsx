import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { LhSegmented } from '../../src/components/segmented'

const OPTIONS = [
  { label: '日', value: 'day' },
  { label: '周', value: 'week' },
  { label: '月', value: 'month' },
]

/** 选项按钮按下标（0 起）取用 */
function option(index: number): HTMLElement {
  return screen.getAllByRole('radio')[index]
}

describe('LhSegmented', () => {
  it('渲染 radiogroup + 每选项真实 button（role=radio）', () => {
    render(<LhSegmented options={OPTIONS} />)
    expect(screen.getByRole('radiogroup')).toHaveClass('lh-segmented')
    expect(screen.getAllByRole('radio')).toHaveLength(3)
    expect(option(0)).toHaveClass('lh-segmented__option')
    expect(option(0)).toHaveTextContent('日')
  })

  it('字符串快捷写法规范化为 { label, value }', () => {
    render(<LhSegmented options={['甲', '乙']} />)
    expect(option(0)).toHaveTextContent('甲')
    expect(option(1)).toHaveTextContent('乙')
  })

  it('value 受控：选中项 aria-checked 与 --checked 类', () => {
    render(<LhSegmented options={OPTIONS} value="week" />)
    expect(option(1)).toHaveAttribute('aria-checked', 'true')
    expect(option(1)).toHaveClass('lh-segmented__option--checked')
    expect(option(0)).toHaveAttribute('aria-checked', 'false')
    expect(option(0)).not.toHaveClass('lh-segmented__option--checked')
  })

  it('受控模式：点击选项 onChange 收到该项 value', () => {
    const onChange = vi.fn()
    render(<LhSegmented options={OPTIONS} value="day" onChange={onChange} />)
    fireEvent.click(option(2))
    expect(onChange).toHaveBeenCalledWith('month')
  })

  it('与 plus 一致：重选当前选中项也触发 onChange（无相等性守卫）', () => {
    const onChange = vi.fn()
    render(<LhSegmented options={OPTIONS} value="day" onChange={onChange} />)
    fireEvent.click(option(0))
    expect(onChange).toHaveBeenCalledWith('day')
  })

  it('非受控模式：defaultValue 起步，点击后选中态迁移', () => {
    const onChange = vi.fn()
    render(<LhSegmented options={OPTIONS} defaultValue="week" onChange={onChange} />)
    expect(option(1)).toHaveAttribute('aria-checked', 'true')
    fireEvent.click(option(0))
    expect(onChange).toHaveBeenCalledWith('day')
    expect(option(0)).toHaveAttribute('aria-checked', 'true')
    expect(option(1)).toHaveAttribute('aria-checked', 'false')
  })

  it('无值时无人选中，首个启用项持有焦点位', () => {
    render(<LhSegmented options={OPTIONS} />)
    expect(option(0)).toHaveAttribute('aria-checked', 'false')
    expect(option(0)).toHaveAttribute('tabindex', '0')
    expect(option(1)).toHaveAttribute('tabindex', '-1')
  })

  it('block：根挂 --block', () => {
    render(<LhSegmented options={OPTIONS} block />)
    expect(screen.getByRole('radiogroup')).toHaveClass('lh-segmented--block')
  })

  it('disabled 整组：按钮禁用、点击不触发、根挂 --disabled', () => {
    const onChange = vi.fn()
    render(<LhSegmented options={OPTIONS} disabled onChange={onChange} />)
    expect(screen.getByRole('radiogroup')).toHaveClass('lh-segmented--disabled')
    expect(option(0)).toBeDisabled()
    fireEvent.click(option(1))
    expect(onChange).not.toHaveBeenCalled()
  })

  it('单项 disabled：该按钮禁用、点击无效，其余可选', () => {
    const onChange = vi.fn()
    render(
      <LhSegmented
        options={[...OPTIONS, { label: '年', value: 'year', disabled: true }]}
        defaultValue="day"
        onChange={onChange}
      />,
    )
    expect(option(3)).toBeDisabled()
    fireEvent.click(option(3))
    expect(onChange).not.toHaveBeenCalled()
    fireEvent.click(option(1))
    expect(onChange).toHaveBeenCalledWith('week')
  })

  it('roving tabindex：选中项可 Tab 进入，其余 -1；无匹配值时首个启用项兜底', () => {
    const { rerender } = render(<LhSegmented options={OPTIONS} value="month" />)
    expect(option(2)).toHaveAttribute('tabindex', '0')
    expect(option(0)).toHaveAttribute('tabindex', '-1')

    rerender(<LhSegmented options={OPTIONS} value="gone" />)
    expect(option(0)).toHaveAttribute('tabindex', '0')
    expect(option(1)).toHaveAttribute('tabindex', '-1')
  })

  it('键盘：ArrowRight / ArrowDown 前进，ArrowLeft / ArrowUp 后退，首尾循环（与 plus 逐键对齐）', () => {
    const onChange = vi.fn()
    render(<LhSegmented options={OPTIONS} defaultValue="week" onChange={onChange} />)
    const group = screen.getByRole('radiogroup')
    fireEvent.keyDown(group, { key: 'ArrowRight' })
    expect(onChange).toHaveBeenLastCalledWith('month')
    fireEvent.keyDown(group, { key: 'ArrowDown' })
    expect(onChange).toHaveBeenLastCalledWith('day')
    fireEvent.keyDown(group, { key: 'ArrowLeft' })
    expect(onChange).toHaveBeenLastCalledWith('month')
    fireEvent.keyDown(group, { key: 'ArrowUp' })
    expect(onChange).toHaveBeenLastCalledWith('week')
  })

  it('键盘：跳过禁用项', () => {
    const onChange = vi.fn()
    render(
      <LhSegmented
        options={[
          { label: '甲', value: 'a' },
          { label: '乙', value: 'b', disabled: true },
          { label: '丙', value: 'c' },
        ]}
        defaultValue="a"
        onChange={onChange}
      />,
    )
    fireEvent.keyDown(screen.getByRole('radiogroup'), { key: 'ArrowRight' })
    expect(onChange).toHaveBeenLastCalledWith('c')
  })

  it('键盘：value 无匹配时从首个启用项出发', () => {
    const onChange = vi.fn()
    render(<LhSegmented options={OPTIONS} value="gone" onChange={onChange} />)
    fireEvent.keyDown(screen.getByRole('radiogroup'), { key: 'ArrowRight' })
    expect(onChange).toHaveBeenLastCalledWith('week')
  })

  it('禁用态不响应键盘', () => {
    const onChange = vi.fn()
    render(<LhSegmented options={OPTIONS} defaultValue="day" disabled onChange={onChange} />)
    fireEvent.keyDown(screen.getByRole('radiogroup'), { key: 'ArrowRight' })
    expect(onChange).not.toHaveBeenCalled()
  })
})
