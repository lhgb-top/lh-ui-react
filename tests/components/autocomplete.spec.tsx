import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { LhAutoComplete } from '@/components/autocomplete'
import type { LhAutocompleteOption } from '@/components/autocomplete'

const options: LhAutocompleteOption[] = [
  { label: '水墨', value: 'ink' },
  { label: '工笔', value: 'fine-brush' },
  { label: '写意', value: 'freehand' },
]

describe('LhAutoComplete', () => {
  it('渲染输入框与占位文案', () => {
    render(<LhAutoComplete options={options} placeholder="请输入画风" />)
    const input = screen.getByRole('combobox')
    expect(input.tagName).toBe('INPUT')
    expect(input).toHaveAttribute('placeholder', '请输入画风')
  })

  it('输入触发过滤并在面板中展示建议', async () => {
    const user = userEvent.setup()
    render(<LhAutoComplete options={options} />)

    const input = screen.getByRole('combobox')
    await user.type(input, '水')
    await waitFor(() => {
      expect(screen.getByRole('listbox')).toBeInTheDocument()
    })
    expect(screen.getByRole('option', { name: '水墨' })).toBeInTheDocument()
    expect(screen.queryByRole('option', { name: '工笔' })).not.toBeInTheDocument()
  })

  it('无匹配时展示空态文案', async () => {
    const user = userEvent.setup()
    render(<LhAutoComplete options={options} />)
    await user.type(screen.getByRole('combobox'), '不存在')
    await waitFor(() => {
      expect(screen.getByText('无匹配数据')).toBeInTheDocument()
    })
  })

  it('点击建议回填输入框并抛 onSelect / onValueChange', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    const onValueChange = vi.fn()
    render(
      <LhAutoComplete options={options} onSelect={onSelect} onValueChange={onValueChange} />,
    )
    const input = screen.getByRole('combobox')
    await user.type(input, '水')
    const option = await screen.findByRole('option', { name: '水墨' })
    await user.click(option)
    expect((input as HTMLInputElement).value).toBe('水墨')
    expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ label: '水墨', value: 'ink' }))
    expect(onValueChange).toHaveBeenCalledWith('水墨')
  })

  it('受控模式：value 驱动输入框，onChange 回抛', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<LhAutoComplete options={options} value="" onValueChange={onValueChange} />)
    const input = screen.getByRole('combobox') as HTMLInputElement
    await user.type(input, '水')
    // 受控：value 固定为 ''，输入不落地（行为与受控 input 一致）
    expect(input.value).toBe('')
    expect(onValueChange).toHaveBeenCalledWith('水')
  })

  it('非受控 defaultValue 初始值', () => {
    render(<LhAutoComplete options={options} defaultValue="写意" />)
    expect((screen.getByRole('combobox') as HTMLInputElement).value).toBe('写意')
  })

  it('键盘导航：方向键移动高亮，Enter 选中，Esc 关闭', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    render(<LhAutoComplete options={options} onSelect={onSelect} />)
    const input = screen.getByRole('combobox')
    await user.type(input, '笔')

    // '笔' 匹配「工笔」一项：ArrowDown 后该项高亮
    await waitFor(() => {
      expect(screen.getAllByRole('option')).toHaveLength(1)
    })
    fireEvent.keyDown(input, { key: 'ArrowDown' })
    await waitFor(() => {
      expect(screen.getAllByRole('option')[0]).toHaveAttribute('aria-selected', 'true')
    })
    fireEvent.keyDown(input, { key: 'Enter' })
    expect(onSelect).toHaveBeenCalledWith(
      expect.objectContaining({ label: '工笔', value: 'fine-brush' }),
    )
  })

  it('Esc 关闭面板', async () => {
    const user = userEvent.setup()
    render(<LhAutoComplete options={options} />)
    const input = screen.getByRole('combobox')
    await user.type(input, '水')
    await waitFor(() => expect(screen.getByRole('listbox')).toBeInTheDocument())
    fireEvent.keyDown(input, { key: 'Escape' })
    await waitFor(() => expect(screen.queryByRole('listbox')).not.toBeInTheDocument())
  })

  it('trigger=focus 聚焦即展开全部建议', async () => {
    const user = userEvent.setup()
    render(<LhAutoComplete options={options} trigger="focus" />)
    await user.click(screen.getByRole('combobox'))
    await waitFor(() => {
      expect(screen.getAllByRole('option')).toHaveLength(3)
    })
  })

  it('clearable 展示清空按钮并清空输入', async () => {
    const user = userEvent.setup()
    const onValueChange = vi.fn()
    render(<LhAutoComplete options={options} clearable onValueChange={onValueChange} />)
    const input = screen.getByRole('combobox') as HTMLInputElement
    await user.type(input, '水')
    const clearBtn = screen.getByRole('button', { name: '清空' })
    await user.click(clearBtn)
    expect(input.value).toBe('')
    expect(onValueChange).toHaveBeenCalledWith('')
  })

  it('disabled 禁用输入', () => {
    render(<LhAutoComplete options={options} disabled />)
    expect(screen.getByRole('combobox')).toBeDisabled()
  })

  it('disabled 选项不可选中', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    const disabledOptions = [
      ...options,
      { label: '禁用项', value: 'x', disabled: true },
    ]
    render(<LhAutoComplete options={disabledOptions} onSelect={onSelect} />)
    await user.type(screen.getByRole('combobox'), '禁')
    const option = await screen.findByRole('option', { name: '禁用项' })
    await user.click(option)
    expect(onSelect).not.toHaveBeenCalled()
  })

  it('aria 语义：combobox + aria-expanded + aria-controls', async () => {
    const user = userEvent.setup()
    render(<LhAutoComplete options={options} />)
    const input = screen.getByRole('combobox')
    expect(input).toHaveAttribute('aria-haspopup', 'listbox')
    expect(input).toHaveAttribute('aria-expanded', 'false')
    await user.type(input, '水')
    await waitFor(() => {
      expect(input).toHaveAttribute('aria-expanded', 'true')
    })
    expect(input.getAttribute('aria-controls')).toBeTruthy()
  })

  it('name 承接隐藏 input 支持原生表单提交', () => {
    const { container } = render(
      <LhAutoComplete options={options} name="style" defaultValue="水墨" />,
    )
    const hidden = container.querySelector('input[type="hidden"]') as HTMLInputElement | null
    expect(hidden).toBeInTheDocument()
    expect(hidden?.name).toBe('style')
    expect(hidden?.value).toBe('水墨')
  })
})
