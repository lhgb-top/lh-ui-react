import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent } from '@testing-library/react'
import { LhInputTag } from '../../src/components/input-tag'

describe('LhInputTag', () => {
  it('渲染容器、输入框与 aria 标签', () => {
    render(<LhInputTag placeholder="输入后回车" ariaLabel="标签输入" />)
    const input = screen.getByRole('textbox')
    expect(input).toHaveClass('lh-input-tag__input')
    expect(input).toHaveAttribute('aria-label', '标签输入')
    expect(input).toHaveAttribute('placeholder', '输入后回车')
  })

  it('defaultValue 非受控：渲染标签条，回车追加标签', () => {
    const onChange = vi.fn()
    const onAdd = vi.fn()
    render(<LhInputTag defaultValue={['水墨']} onChange={onChange} onAdd={onAdd} />)
    expect(screen.getByText('水墨')).toHaveClass('lh-input-tag__tag-text')

    const input = screen.getByRole('textbox') as HTMLInputElement
    fireEvent.change(input, { target: { value: '宣纸' } })
    fireEvent.keyDown(input, { key: 'Enter' })
    expect(onChange).toHaveBeenCalledWith(['水墨', '宣纸'])
    expect(onAdd).toHaveBeenCalledWith('宣纸')
    expect(input.value).toBe('')
  })

  it('受控 value：外部传入渲染', () => {
    const { rerender } = render(<LhInputTag value={['a', 'b']} />)
    expect(screen.getByText('a')).toBeInTheDocument()
    expect(screen.getByText('b')).toBeInTheDocument()
    rerender(<LhInputTag value={['a']} />)
    expect(screen.queryByText('b')).toBeNull()
  })

  it('重复标签默认拒绝并清空输入；allowDuplicate 放行', () => {
    const onChange = vi.fn()
    const input = ({ allowDuplicate }: { allowDuplicate?: boolean }) => {
      const utils = render(
        <LhInputTag defaultValue={['水墨']} allowDuplicate={allowDuplicate} onChange={onChange} />,
      )
      const el = utils.getByRole('textbox') as HTMLInputElement
      fireEvent.change(el, { target: { value: '水墨' } })
      fireEvent.keyDown(el, { key: 'Enter' })
      utils.unmount()
      return el.value
    }
    expect(input({})).toBe('')
    expect(onChange).not.toHaveBeenCalled()
    expect(input({ allowDuplicate: true })).toBe('')
    expect(onChange).toHaveBeenCalledWith(['水墨', '水墨'])
  })

  it('max 上限拦截', () => {
    const onChange = vi.fn()
    render(<LhInputTag defaultValue={['a', 'b']} max={2} onChange={onChange} />)
    const input = screen.getByRole('textbox') as HTMLInputElement
    fireEvent.change(input, { target: { value: 'c' } })
    fireEvent.keyDown(input, { key: 'Enter' })
    expect(onChange).not.toHaveBeenCalled()
    expect(input.value).toBe('')
  })

  it('关闭按钮移除标签并触发 onRemove', () => {
    const onChange = vi.fn()
    const onRemove = vi.fn()
    render(
      <LhInputTag defaultValue={['水墨', '宣纸']} onChange={onChange} onRemove={onRemove} />,
    )
    const close = screen.getAllByRole('button', { name: '移除标签' })[0]
    fireEvent.click(close)
    expect(onChange).toHaveBeenCalledWith(['宣纸'])
    expect(onRemove).toHaveBeenCalledWith('水墨')
  })

  it('Backspace 空输入删除最后一个标签', () => {
    const onChange = vi.fn()
    render(<LhInputTag defaultValue={['水墨', '宣纸']} onChange={onChange} />)
    const input = screen.getByRole('textbox') as HTMLInputElement
    fireEvent.keyDown(input, { key: 'Backspace' })
    expect(onChange).toHaveBeenCalledWith(['水墨'])
  })

  it('comma 触发键：提交当前输入但不把逗号送进输入框', () => {
    const onChange = vi.fn()
    render(<LhInputTag trigger="comma" defaultValue={[]} onChange={onChange} />)
    const input = screen.getByRole('textbox') as HTMLInputElement
    fireEvent.change(input, { target: { value: 'a' } })
    fireEvent.keyDown(input, { key: ',' })
    expect(onChange).toHaveBeenCalledWith(['a'])
    expect(input.value).toBe('')
  })

  it('readonly / disabled 不产生标签、关闭按钮不渲染', () => {
    const { container: ro } = render(<LhInputTag defaultValue={['水墨']} readonly />)
    expect((ro.firstElementChild as HTMLElement)).toHaveClass('lh-input-tag--readonly')
    expect(ro.querySelectorAll('.lh-input-tag__tag-close')).toHaveLength(0)

    const { container: dis } = render(<LhInputTag defaultValue={['水墨']} disabled />)
    expect((dis.firstElementChild as HTMLElement)).toHaveClass('lh-input-tag--disabled')
    expect(dis.querySelectorAll('.lh-input-tag__tag-close')).toHaveLength(0)
  })
})
