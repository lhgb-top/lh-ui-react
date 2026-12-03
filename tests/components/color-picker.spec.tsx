import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { LhColorPicker } from '../../src/components/color-picker'

describe('LhColorPicker', () => {
  it('渲染触发器（swatch + 色值 + aria 标签）', () => {
    render(<LhColorPicker value="#2B4C7C" ariaLabel="颜色选择器" />)
    const trigger = screen.getByRole('button', { name: '颜色选择器' })
    expect(trigger).toHaveClass('lh-color-picker')
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    expect(trigger).toHaveTextContent('#2b4c7c')
    const swatch = trigger.querySelector('.lh-color-picker__swatch') as HTMLElement
    expect(swatch.style.backgroundColor).toBeTruthy()
  })

  it('非法颜色值展示占位并落 --empty 根级类（样式源契约）', () => {
    const { container } = render(<LhColorPicker value="not-a-color" placeholder="选个色" />)
    const trigger = container.firstElementChild as HTMLElement
    expect(trigger).toHaveClass('lh-color-picker--empty')
    expect(trigger).toHaveTextContent('选个色')
  })

  it('点击展开面板（Portal 挂 body），Esc / 再点击收起', async () => {
    render(<LhColorPicker value="#2B4C7C" />)
    const trigger = screen.getByRole('button', { name: '颜色选择器' })
    fireEvent.click(trigger)
    const panel = await waitFor(() => {
      const el = document.querySelector('.lh-color-picker__panel') as HTMLElement
      expect(el).toBeTruthy()
      return el
    })
    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    expect(panel.querySelector('.lh-color-picker__saturation')).toBeTruthy()
    expect(panel.querySelector('.lh-color-picker__hue')).toBeTruthy()
    // Esc 收起
    fireEvent.keyDown(trigger, { key: 'Escape' })
    await waitFor(() => expect(document.querySelector('.lh-color-picker__panel')).toBeNull())
  })

  it('hue 滑杆键盘方向键调整色相并上抛 onChange', async () => {
    const onChange = vi.fn()
    render(<LhColorPicker value="#ff0000" onChange={onChange} />)
    fireEvent.click(screen.getByRole('button', { name: '颜色选择器' }))
    const hue = await screen.findByRole('slider', { name: '色相' })
    expect(hue).toHaveAttribute('aria-valuemin', '0')
    expect(hue).toHaveAttribute('aria-valuemax', '360')
    // #ff0000 的 hue=0；右移 1° 输出 #ff1500 附近的 hex（断言「值变化且是合法 hex」）
    fireEvent.keyDown(hue, { key: 'ArrowRight' })
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(String(onChange.mock.calls[0][0])).toMatch(/^#[0-9a-fA-F]{6}$/)
    expect(onChange.mock.calls[0][0]).not.toBe('#ff0000')
  })

  it('showAlpha 渲染透明度滑杆，键盘调整上抛 rgba 格式', async () => {
    const onChange = vi.fn()
    render(<LhColorPicker value="rgba(255,0,0,1)" format="rgb" showAlpha onChange={onChange} />)
    fireEvent.click(screen.getByRole('button', { name: '颜色选择器' }))
    const alpha = await screen.findByRole('slider', { name: '透明度' })
    fireEvent.keyDown(alpha, { key: 'ArrowLeft' })
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(String(onChange.mock.calls[0][0])).toMatch(/^rgba\(/)
  })

  it('输入框 Enter 提交合法颜色；非法值回退当前显示值', async () => {
    const onChange = vi.fn()
    // 非受控（defaultValue）：内部 state 即时更新，回退逻辑可直接断言
    render(<LhColorPicker defaultValue="#2B4C7C" onChange={onChange} />)
    fireEvent.click(screen.getByRole('button', { name: '颜色选择器' }))
    const input = await screen.findByLabelText('颜色值') as HTMLInputElement
    expect(input.value.toLowerCase()).toBe('#2b4c7c')
    fireEvent.change(input, { target: { value: '#123456' } })
    fireEvent.keyDown(input, { key: 'Enter' })
    expect(onChange).toHaveBeenCalledWith('#123456')
    fireEvent.change(input, { target: { value: 'oops' } })
    fireEvent.blur(input)
    await waitFor(() => expect(input.value.toLowerCase()).toBe('#123456'))
  })

  it('预设色板点击选中', async () => {
    const onChange = vi.fn()
    render(
      <LhColorPicker value="#2B4C7C" predefine={['#FF0000', '#00FF00']} onChange={onChange} />,
    )
    fireEvent.click(screen.getByRole('button', { name: '颜色选择器' }))
    const items = await screen.findAllByRole('listitem')
    expect(items).toHaveLength(2)
    fireEvent.click(items[1])
    expect(onChange).toHaveBeenCalledWith('#00FF00')
  })

  it('clearable 且有值时渲染清除按钮，点击置空并触发 onClear', () => {
    const onChange = vi.fn()
    const onClear = vi.fn()
    render(
      <LhColorPicker value="#2B4C7C" clearable onChange={onChange} onClear={onClear} />,
    )
    const clear = screen.getByRole('button', { name: '清除' })
    fireEvent.click(clear)
    expect(onChange).toHaveBeenCalledWith('')
    expect(onClear).toHaveBeenCalledTimes(1)
  })

  it('disabled 不展开面板', () => {
    render(<LhColorPicker value="#2B4C7C" disabled />)
    fireEvent.click(screen.getByRole('button', { name: '颜色选择器' }))
    expect(document.querySelector('.lh-color-picker__panel')).toBeNull()
  })

  it('size 落成修饰类', () => {
    const { container } = render(<LhColorPicker value="#2B4C7C" size="small" />)
    expect(container.firstElementChild).toHaveClass('lh-color-picker--small')
  })
})
