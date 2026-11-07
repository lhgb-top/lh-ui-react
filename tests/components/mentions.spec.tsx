import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { LhMentions } from '@/components/mentions'
import type { LhMentionOption } from '@/components/mentions'

const members: LhMentionOption[] = [
  { label: '张三', value: 'zhangsan' },
  { label: '张无忌', value: 'zhangwuji' },
  { label: '李四', value: 'lisi' },
]

describe('LhMentions', () => {
  it('渲染 textarea 与占位文案', () => {
    render(<LhMentions options={members} placeholder="请输入" />)
    const input = screen.getByRole('combobox')
    expect(input.tagName).toBe('TEXTAREA')
    expect(input).toHaveAttribute('placeholder', '请输入')
  })

  it('输入 @ 后展示全部候选', async () => {
    const user = userEvent.setup()
    render(<LhMentions options={members} />)
    const input = screen.getByRole('combobox') as HTMLTextAreaElement
    await user.click(input)
    await user.type(input, '@')
    await waitFor(() => {
      expect(screen.getAllByRole('option')).toHaveLength(3)
    })
  })

  it('检索串过滤候选（@张 匹配两项）', async () => {
    const user = userEvent.setup()
    render(<LhMentions options={members} />)
    const input = screen.getByRole('combobox') as HTMLTextAreaElement
    await user.click(input)
    await user.type(input, '@张')
    await waitFor(() => {
      const labels = screen.getAllByRole('option').map((o) => o.textContent)
      expect(labels).toEqual(['张三', '张无忌'])
    })
  })

  it('选中候选后写回文本（label + 空格），抛 onSelect 与新文本', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    const onValueChange = vi.fn()
    render(
      <LhMentions options={members} onSelect={onSelect} onValueChange={onValueChange} />,
    )
    const input = screen.getByRole('combobox') as HTMLTextAreaElement
    await user.click(input)
    await user.type(input, '你好@张')
    const option = await screen.findByRole('option', { name: '张三' })
    await user.click(option)
    // insertMention 把光标前的搜索串替换为完整提及：'你好@张三 '
    expect(input.value).toBe('你好@张三 ')
    expect(onSelect).toHaveBeenCalledWith(
      expect.objectContaining({ label: '张三', value: 'zhangsan' }),
      '你好@张三 ',
    )
    expect(onValueChange).toHaveBeenCalledWith('你好@张三 ')
  })

  it('邮箱伪前缀不触发面板', async () => {
    const user = userEvent.setup()
    render(<LhMentions options={members} />)
    const input = screen.getByRole('combobox') as HTMLTextAreaElement
    await user.click(input)
    await user.type(input, '联系 a@b.com')
    await waitFor(() => {
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
    })
    // 中文紧贴 @ 仍触发
    await user.clear(input)
    await user.type(input, '你好@张')
    await waitFor(() => {
      expect(screen.getByRole('option', { name: '张三' })).toBeInTheDocument()
    })
  })

  it('空格闭合提及后面板收起', async () => {
    const user = userEvent.setup()
    render(<LhMentions options={members} />)
    const input = screen.getByRole('combobox') as HTMLTextAreaElement
    await user.click(input)
    await user.type(input, '@张三 ')
    // '@张三 ' 末尾空格使上下文闭合，无活动提及
    await waitFor(() => {
      expect(screen.queryByRole('listbox')).not.toBeInTheDocument()
    })
  })

  it('受控模式：value 驱动文本', () => {
    render(<LhMentions options={members} value="固定文本" />)
    expect((screen.getByRole('combobox') as HTMLTextAreaElement).value).toBe('固定文本')
  })

  it('非受控 defaultValue 初始值', () => {
    render(<LhMentions options={members} defaultValue="默认" />)
    expect((screen.getByRole('combobox') as HTMLTextAreaElement).value).toBe('默认')
  })

  it('键盘导航：ArrowDown 高亮首项，Enter 选中', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    render(<LhMentions options={members} onSelect={onSelect} />)
    const input = screen.getByRole('combobox') as HTMLTextAreaElement
    await user.click(input)
    await user.type(input, '@')
    await waitFor(() => expect(screen.getAllByRole('option')).toHaveLength(3))
    fireEvent.keyDown(input, { key: 'ArrowDown' })
    await waitFor(() => {
      expect(screen.getAllByRole('option')[0]).toHaveAttribute('aria-selected', 'true')
    })
    fireEvent.keyDown(input, { key: 'Enter' })
    await waitFor(() => {
      expect(input.value).toContain('@张三')
    })
    expect(onSelect).toHaveBeenCalled()
  })

  it('Esc 关闭面板', async () => {
    const user = userEvent.setup()
    render(<LhMentions options={members} />)
    const input = screen.getByRole('combobox') as HTMLTextAreaElement
    await user.click(input)
    await user.type(input, '@')
    await waitFor(() => expect(screen.getByRole('listbox')).toBeInTheDocument())
    fireEvent.keyDown(input, { key: 'Escape' })
    await waitFor(() => expect(screen.queryByRole('listbox')).not.toBeInTheDocument())
  })

  it('disabled 禁用输入', () => {
    render(<LhMentions options={members} disabled />)
    expect(screen.getByRole('combobox')).toBeDisabled()
  })

  it('disabled 候选不可选中', async () => {
    const user = userEvent.setup()
    const onSelect = vi.fn()
    const disabledMembers = [...members, { label: '王五', value: 'wangwu', disabled: true }]
    render(<LhMentions options={disabledMembers} onSelect={onSelect} />)
    const input = screen.getByRole('combobox') as HTMLTextAreaElement
    await user.click(input)
    await user.type(input, '@王')
    const option = await screen.findByRole('option', { name: '王五' })
    await user.click(option)
    expect(onSelect).not.toHaveBeenCalled()
  })

  it('无匹配候选时展示空态文案', async () => {
    const user = userEvent.setup()
    render(<LhMentions options={members} />)
    const input = screen.getByRole('combobox') as HTMLTextAreaElement
    await user.click(input)
    await user.type(input, '@不存在')
    await waitFor(() => {
      expect(screen.getByText('无匹配成员')).toBeInTheDocument()
    })
  })

  it('name 承接隐藏 input 支持原生表单提交', () => {
    const { container } = render(
      <LhMentions options={members} name="comment" defaultValue="你好" />,
    )
    const hidden = container.querySelector('input[type="hidden"]') as HTMLInputElement | null
    expect(hidden).toBeInTheDocument()
    expect(hidden?.name).toBe('comment')
    expect(hidden?.value).toBe('你好')
  })
})
