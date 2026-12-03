import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, fireEvent, act } from '@testing-library/react'
import { LhSearch } from '@/components/search'

describe('LhSearch', () => {
  beforeEach(() => {
    vi.useFakeTimers()
  })
  afterEach(() => {
    vi.useRealTimers()
    vi.restoreAllMocks()
  })

  it('渲染根类名（默认 round）与 input 元素', () => {
    render(<LhSearch placeholder="请输入关键词" ariaLabel="搜索商品" />)
    const root = screen.getByLabelText('搜索商品')
    expect(root).toHaveClass('lh-search')
    expect(root).toHaveClass('lh-search--round')
    const input = root.querySelector('input')!
    expect(input).toHaveClass('lh-search__input')
    expect(input.getAttribute('placeholder')).toBe('请输入关键词')
  })

  it('square 形态修饰', () => {
    const { container } = render(<LhSearch shape="square" />)
    expect(container.firstChild).toHaveClass('lh-search--square')
  })

  it('输入经防抖合并回写 onChange', () => {
    const onChange = vi.fn()
    render(<LhSearch onChange={onChange} />)
    const input = screen.getByRole('textbox')
    fireEvent.change(input, { target: { value: '口' } })
    fireEvent.change(input, { target: { value: '口红' } })
    expect(onChange).not.toHaveBeenCalled()
    act(() => {
      vi.advanceTimersByTime(300)
    })
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange).toHaveBeenCalledWith('口红')
  })

  it('Enter 提交 onSearch 并刷新待发值', () => {
    const onChange = vi.fn()
    const onSearch = vi.fn()
    render(<LhSearch onChange={onChange} onSearch={onSearch} />)
    const input = screen.getByRole('textbox')
    fireEvent.change(input, { target: { value: '口红' } })
    fireEvent.keyDown(input, { key: 'Enter' })
    expect(onChange).toHaveBeenCalledTimes(1)
    expect(onChange).toHaveBeenCalledWith('口红')
    expect(onSearch).toHaveBeenCalledTimes(1)
    expect(onSearch).toHaveBeenCalledWith('口红')
  })

  it('Enter 提交在 IME 组合态不触发', () => {
    const onSearch = vi.fn()
    render(<LhSearch onSearch={onSearch} />)
    const input = screen.getByRole('textbox')
    fireEvent.change(input, { target: { value: '口红' } })
    // 原生 KeyboardEvent 携带 isComposing（fireEvent 的合成构造不一定透传）
    input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', isComposing: true, bubbles: true }))
    expect(onSearch).not.toHaveBeenCalled()
  })

  it('清除按钮：有值且可交互才显示，点击清空并回写', () => {
    const onChange = vi.fn()
    const onClear = vi.fn()
    const { rerender } = render(
      <LhSearch modelValue="口红" onChange={onChange} onClear={onClear} />,
    )
    const clear = screen.getByLabelText('清除')
    expect(clear).toHaveClass('lh-search__clear')
    fireEvent.click(clear)
    expect(onChange).toHaveBeenCalledWith('')
    expect(onClear).toHaveBeenCalledTimes(1)
    // modelValue 未传时（受控 true -> 清空后受控值仍为口红）按钮按 innerValue 隐藏由外部回写驱动
    rerender(<LhSearch modelValue="" onChange={onChange} onClear={onClear} />)
    expect(screen.queryByLabelText('清除')).toBeNull()
  })

  it('clearable=false 不显示清除按钮', () => {
    render(<LhSearch modelValue="口红" clearable={false} />)
    expect(screen.queryByLabelText('清除')).toBeNull()
  })

  it('禁用态不显示清除且带修饰类', () => {
    render(<LhSearch modelValue="口红" disabled ariaLabel="搜索" />)
    const root = screen.getByLabelText('搜索')
    expect(root).toHaveClass('lh-search--disabled')
    expect(screen.queryByLabelText('清除')).toBeNull()
  })

  it('只读态不显示清除按钮', () => {
    render(<LhSearch modelValue="口红" readonly />)
    expect(screen.queryByLabelText('清除')).toBeNull()
  })

  it('cancelText 传入才渲染取消按钮并回调', () => {
    const onCancel = vi.fn()
    const { rerender } = render(<LhSearch cancelText="取消" onCancel={onCancel} />)
    fireEvent.click(screen.getByText('取消'))
    expect(onCancel).toHaveBeenCalledTimes(1)
    rerender(<LhSearch onCancel={onCancel} />)
    expect(screen.queryByText('取消')).toBeNull()
  })

  it('maxLength 截断输入', () => {
    const onChange = vi.fn()
    render(<LhSearch maxLength={5} onChange={onChange} />)
    fireEvent.change(screen.getByRole('textbox'), { target: { value: '1234567890' } })
    act(() => {
      vi.advanceTimersByTime(300)
    })
    expect(onChange).toHaveBeenCalledWith('12345')
  })

  it('外部 modelValue 变化同步本地镜像', () => {
    const { rerender } = render(<LhSearch modelValue="口红" />)
    const input = screen.getByRole('textbox') as HTMLInputElement
    expect(input.value).toBe('口红')
    rerender(<LhSearch modelValue="胭脂" />)
    expect(input.value).toBe('胭脂')
  })

  it('aria-label 兜底取 placeholder', () => {
    render(<LhSearch placeholder="搜索商品" />)
    expect(screen.getByPlaceholderText('搜索商品').parentElement).toHaveAttribute(
      'aria-label',
      '搜索商品',
    )
  })

  it('focus / blur 事件与聚焦修饰', () => {
    const onFocus = vi.fn()
    const onBlur = vi.fn()
    render(<LhSearch onFocus={onFocus} onBlur={onBlur} ariaLabel="搜索" />)
    const root = screen.getByLabelText('搜索')
    const input = screen.getByRole('textbox')
    fireEvent.focus(input)
    expect(root).toHaveClass('lh-search--focused')
    expect(onFocus).toHaveBeenCalledTimes(1)
    fireEvent.blur(input)
    expect(root).not.toHaveClass('lh-search--focused')
    expect(onBlur).toHaveBeenCalledTimes(1)
  })
})
