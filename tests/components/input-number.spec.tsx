import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { LhInputNumber } from '../../src/components/input-number'

describe('LhInputNumber', () => {
  it('渲染包裹结构、增减按钮与 spinbutton 语义', () => {
    const { container } = render(<LhInputNumber value={3} min={0} max={10} />)
    const input = screen.getByRole('spinbutton')
    expect(input).toHaveClass('lh-input-number__input')
    expect(input.closest('.lh-input-number')).not.toBeNull()
    expect(input).toHaveAttribute('aria-valuemin', '0')
    expect(input).toHaveAttribute('aria-valuemax', '10')
    expect(input).toHaveAttribute('aria-valuenow', '3')
    expect(container.querySelector('.lh-input-number__decrease .lh-input-number__icon')).toHaveTextContent('-')
    expect(container.querySelector('.lh-input-number__increase .lh-input-number__icon')).toHaveTextContent('+')
  })

  it('value 为 null 时不输出 aria-valuenow', () => {
    render(<LhInputNumber />)
    expect(screen.getByRole('spinbutton')).not.toHaveAttribute('aria-valuenow')
  })

  it('controls=false 不渲染增减按钮', () => {
    const { container } = render(<LhInputNumber controls={false} />)
    expect(container.querySelector('.lh-input-number__decrease')).toBeNull()
    expect(container.querySelector('.lh-input-number__increase')).toBeNull()
  })

  it('非受控：defaultValue 起步，点击按钮 ±step 步进', () => {
    const { container } = render(<LhInputNumber defaultValue={1} step={2} />)
    const input = screen.getByRole('spinbutton')
    fireEvent.click(container.querySelector('.lh-input-number__increase') as HTMLButtonElement)
    expect(input).toHaveValue('3')
    fireEvent.click(container.querySelector('.lh-input-number__decrease') as HTMLButtonElement)
    expect(input).toHaveValue('1')
  })

  it('value 为 null 时点击加号从 step 起步', () => {
    const onChange = vi.fn()
    const { container } = render(<LhInputNumber value={null} onChange={onChange} step={5} />)
    fireEvent.click(container.querySelector('.lh-input-number__increase') as HTMLButtonElement)
    expect(onChange).toHaveBeenCalledWith(5)
  })

  it('受控模式：点击按钮 onChange 报步进值，外部不回写则显示不变', () => {
    const onChange = vi.fn()
    const { container } = render(<LhInputNumber value={3} onChange={onChange} />)
    fireEvent.click(container.querySelector('.lh-input-number__increase') as HTMLButtonElement)
    expect(onChange).toHaveBeenCalledWith(4)
    expect(screen.getByRole('spinbutton')).toHaveValue('3')
  })

  it('min/max 钳制：到达边界后对应按钮禁用', () => {
    const { container } = render(<LhInputNumber defaultValue={10} min={1} max={10} step={9} />)
    const increase = container.querySelector('.lh-input-number__increase') as HTMLButtonElement
    const decrease = container.querySelector('.lh-input-number__decrease') as HTMLButtonElement
    expect(increase).toBeDisabled()
    expect(decrease).not.toBeDisabled()
    fireEvent.click(decrease)
    expect(decrease).toBeDisabled()
    expect(screen.getByRole('spinbutton')).toHaveValue('1')
  })

  it('键盘：ArrowUp / ArrowDown 步进并触发 onChange', () => {
    const onChange = vi.fn()
    render(<LhInputNumber defaultValue={2} onChange={onChange} />)
    const input = screen.getByRole('spinbutton')
    fireEvent.keyDown(input, { key: 'ArrowUp' })
    expect(onChange).toHaveBeenLastCalledWith(3)
    expect(input).toHaveValue('3')
    fireEvent.keyDown(input, { key: 'ArrowDown' })
    expect(onChange).toHaveBeenLastCalledWith(2)
  })

  it('键盘：边界处方向键不越界', () => {
    const onChange = vi.fn()
    render(<LhInputNumber value={10} min={1} max={10} onChange={onChange} />)
    fireEvent.keyDown(screen.getByRole('spinbutton'), { key: 'ArrowUp' })
    expect(onChange).not.toHaveBeenCalled()
  })

  it('失焦提交：合法输入经 min/max 钳制后回写', () => {
    const onChange = vi.fn()
    render(<LhInputNumber defaultValue={1} min={1} max={10} onChange={onChange} />)
    const input = screen.getByRole('spinbutton')
    fireEvent.change(input, { target: { value: '8' } })
    fireEvent.blur(input)
    expect(onChange).toHaveBeenCalledWith(8)
    expect(input).toHaveValue('8')
  })

  it('失焦提交：越界输入被钳制到边界', () => {
    const onChange = vi.fn()
    render(<LhInputNumber defaultValue={5} min={1} max={10} onChange={onChange} />)
    const input = screen.getByRole('spinbutton')
    fireEvent.change(input, { target: { value: '99' } })
    fireEvent.blur(input)
    expect(onChange).toHaveBeenCalledWith(10)
  })

  it('失焦提交：非法数字不提交且显示回退', () => {
    const onChange = vi.fn()
    render(<LhInputNumber defaultValue={3} onChange={onChange} />)
    const input = screen.getByRole('spinbutton')
    fireEvent.change(input, { target: { value: 'abc' } })
    fireEvent.blur(input)
    expect(onChange).not.toHaveBeenCalled()
    expect(input).toHaveValue('3')
  })

  it('失焦提交：清空输入提交 null', () => {
    const onChange = vi.fn()
    render(<LhInputNumber defaultValue={3} onChange={onChange} />)
    const input = screen.getByRole('spinbutton')
    fireEvent.change(input, { target: { value: '' } })
    fireEvent.blur(input)
    expect(onChange).toHaveBeenCalledWith(null)
  })

  it('回车提交草稿', () => {
    const onChange = vi.fn()
    render(<LhInputNumber defaultValue={1} onChange={onChange} />)
    const input = screen.getByRole('spinbutton')
    fireEvent.change(input, { target: { value: '7' } })
    fireEvent.keyDown(input, { key: 'Enter' })
    expect(onChange).toHaveBeenCalledWith(7)
  })

  it('precision：输入按小数位取整', () => {
    const onChange = vi.fn()
    render(<LhInputNumber defaultValue={1} precision={2} onChange={onChange} />)
    const input = screen.getByRole('spinbutton')
    fireEvent.change(input, { target: { value: '1.234' } })
    fireEvent.blur(input)
    expect(onChange).toHaveBeenCalledWith(1.23)
    expect(input).toHaveValue('1.23')
  })

  it('stepStrictly：输入四舍五入吸附到 step 网格', () => {
    const onChange = vi.fn()
    const { rerender } = render(
      <LhInputNumber defaultValue={10} step={10} stepStrictly onChange={onChange} />,
    )
    const input = screen.getByRole('spinbutton')
    fireEvent.change(input, { target: { value: '12' } })
    fireEvent.blur(input)
    expect(onChange).toHaveBeenLastCalledWith(10)

    rerender(<LhInputNumber defaultValue={10} step={10} stepStrictly onChange={onChange} />)
    fireEvent.change(input, { target: { value: '16' } })
    fireEvent.blur(input)
    expect(onChange).toHaveBeenLastCalledWith(20)
  })

  it('disabled：按钮与输入禁用，键盘不响应', () => {
    const onChange = vi.fn()
    const { container } = render(<LhInputNumber defaultValue={3} disabled onChange={onChange} />)
    const input = screen.getByRole('spinbutton')
    expect(input).toBeDisabled()
    expect(container.querySelector('.lh-input-number__increase')).toBeDisabled()
    expect(container.querySelector('.lh-input-number__decrease')).toBeDisabled()
    fireEvent.keyDown(input, { key: 'ArrowUp' })
    expect(onChange).not.toHaveBeenCalled()
  })

  it('disabled 挂根修饰类，size 在根与输入双挂类名', () => {
    const { container } = render(<LhInputNumber disabled size="large" />)
    const root = container.querySelector('.lh-input-number') as HTMLElement
    expect(root).toHaveClass('lh-input-number--disabled')
    expect(root).toHaveClass('lh-input-number--large')
    expect(screen.getByRole('spinbutton')).toHaveClass('lh-input-number--large')
  })

  it('placeholder / name 透传原生属性', () => {
    render(<LhInputNumber placeholder="数量" name="quantity" />)
    const input = screen.getByPlaceholderText('数量')
    expect(input).toHaveAttribute('name', 'quantity')
  })
})
