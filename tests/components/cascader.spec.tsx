import { describe, it, expect, vi } from 'vitest'
import { useState } from 'react'
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react'
import { LhCascader } from '../../src/components/cascader'
import type { LhCascaderNode } from '../../src/components/cascader'

const OPTIONS: LhCascaderNode[] = [
  {
    label: '浙江',
    value: 'zhejiang',
    children: [
      { label: '杭州', value: 'hangzhou', children: [{ label: '西湖', value: 'xihu' }] },
      {
        label: '宁波',
        value: 'ningbo',
        disabled: true,
        children: [{ label: '老外滩', value: 'waitan' }],
      },
    ],
  },
  {
    label: '江苏',
    value: 'jiangsu',
    children: [
      { label: '南京', value: 'nanjing', children: [{ label: '夫子庙', value: 'fuzimiao' }] },
    ],
  },
]

/** focusColumnItem 把焦点查询排进宏任务，统一在此冲刷 */
async function flushFocus() {
  await act(async () => {
    await new Promise((resolve) => setTimeout(resolve, 0))
  })
}

/** 打开面板（点击容器根），返回触发器 input */
async function openPanel() {
  const trigger = screen.getByRole('combobox')
  fireEvent.click(trigger.closest('.lh-cascader') as HTMLElement)
  await screen.findByRole('dialog')
  return trigger
}

describe('LhCascader', () => {
  it('渲染 combobox 触发器与占位文案（语言包兜底）', () => {
    render(<LhCascader options={OPTIONS} />)
    const trigger = screen.getByRole('combobox')
    expect(trigger).toHaveClass('lh-cascader__input-inner')
    expect(trigger).toHaveAttribute('placeholder', '请选择')
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    expect(trigger).toHaveAttribute('aria-haspopup', 'dialog')
  })

  it('点击展开面板并标记 aria-expanded / aria-controls', async () => {
    render(<LhCascader options={OPTIONS} />)
    const trigger = await openPanel()
    const panel = screen.getByRole('dialog')
    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    expect(trigger).toHaveAttribute('aria-controls', panel.id)
    // 第一列渲染全部一级节点，列带 listbox 语义与层级标注
    const column = screen.getAllByRole('listbox')[0]
    expect(column).toHaveAttribute('aria-label', '第 1 级')
    expect(column.querySelectorAll('.lh-cascader-panel__item')).toHaveLength(2)
  })

  it('点击父节点展开下一列，点击叶节点触发 onChange（值 + 节点路径）并收起', async () => {
    const onChange = vi.fn()
    render(<LhCascader options={OPTIONS} onChange={onChange} />)
    await openPanel()
    fireEvent.click(await screen.findByText('浙江'))
    // 展开第二列
    expect((await screen.findAllByRole('listbox'))).toHaveLength(2)
    fireEvent.click(await screen.findByText('杭州'))
    fireEvent.click(await screen.findByText('西湖'))
    expect(onChange).toHaveBeenCalledWith(['zhejiang', 'hangzhou', 'xihu'], [
      expect.objectContaining({ value: 'zhejiang' }),
      expect.objectContaining({ value: 'hangzhou' }),
      expect.objectContaining({ value: 'xihu' }),
    ])
    await waitFor(() =>
      expect(screen.getByRole('combobox')).toHaveAttribute('aria-expanded', 'false'),
    )
  })

  it('受控值回显完整路径，showAllLevels=false 只显示末级', () => {
    const { rerender } = render(
      <LhCascader options={OPTIONS} value={['zhejiang', 'hangzhou', 'xihu']} />,
    )
    expect(screen.getByRole('combobox')).toHaveValue('浙江 / 杭州 / 西湖')
    rerender(
      <LhCascader
        options={OPTIONS}
        value={['zhejiang', 'hangzhou', 'xihu']}
        showAllLevels={false}
      />,
    )
    expect(screen.getByRole('combobox')).toHaveValue('西湖')
  })

  it('展开链上的项标记 active（--active 类 + aria-selected）', async () => {
    render(<LhCascader options={OPTIONS} />)
    await openPanel()
    fireEvent.click(await screen.findByText('浙江'))
    await screen.findByText('杭州')
    const activeItem = screen.getByText('浙江').closest('.lh-cascader-panel__item')
    expect(activeItem).toHaveClass('lh-cascader-panel__item--active')
    expect(activeItem).toHaveAttribute('aria-selected', 'true')
  })

  it('禁用项 aria-disabled 且不可选中', async () => {
    const onChange = vi.fn()
    render(<LhCascader options={OPTIONS} onChange={onChange} />)
    await openPanel()
    // 宁波在第二列：先展开浙江
    fireEvent.click(await screen.findByText('浙江'))
    const disabledItem = await screen.findByText('宁波')
    expect(disabledItem.closest('.lh-cascader-panel__item')).toHaveAttribute(
      'aria-disabled',
      'true',
    )
    fireEvent.click(disabledItem)
    expect(onChange).not.toHaveBeenCalled()
  })

  it('悬停父节点直接展开（cascading 模式）', async () => {
    render(<LhCascader options={OPTIONS} />)
    await openPanel()
    fireEvent.mouseEnter(await screen.findByText('浙江'))
    expect(await screen.findByText('杭州')).toBeInTheDocument()
  })

  it('cascading=false 时悬停不展开，点击才展开', async () => {
    render(<LhCascader options={OPTIONS} cascading={false} />)
    await openPanel()
    fireEvent.mouseEnter(await screen.findByText('浙江'))
    expect(screen.queryByText('杭州')).toBeNull()
    fireEvent.click(screen.getByText('浙江'))
    expect(await screen.findByText('杭州')).toBeInTheDocument()
  })

  it('checkStrictly 允许选中非叶节点', async () => {
    const onChange = vi.fn()
    render(<LhCascader options={OPTIONS} checkStrictly onChange={onChange} />)
    await openPanel()
    fireEvent.click(await screen.findByText('浙江'))
    expect(onChange).toHaveBeenCalledWith(['zhejiang'], [
      expect.objectContaining({ value: 'zhejiang' }),
    ])
  })

  it('emitPath=false 只回传末级值，回显时从叶值还原完整路径', async () => {
    const onChange = vi.fn()
    const { unmount } = render(
      <LhCascader options={OPTIONS} emitPath={false} onChange={onChange} />,
    )
    await openPanel()
    fireEvent.click(await screen.findByText('浙江'))
    fireEvent.click(await screen.findByText('杭州'))
    fireEvent.click(await screen.findByText('西湖'))
    expect(onChange).toHaveBeenLastCalledWith(['xihu'], expect.anything())
    unmount()
    // 程序化回显：单值也能还原「浙江 / 杭州 / 西湖」
    render(<LhCascader options={OPTIONS} emitPath={false} value={['xihu']} />)
    expect(screen.getByRole('combobox')).toHaveValue('浙江 / 杭州 / 西湖')
  })

  it('ArrowDown 在列内移动焦点，ArrowRight 展开并进入下一列', async () => {
    render(<LhCascader options={OPTIONS} />)
    const trigger = screen.getByRole('combobox')
    // ArrowDown 直接打开面板，焦点落到第一列首个可 Tab 项
    fireEvent.keyDown(trigger, { key: 'ArrowDown' })
    await screen.findByRole('dialog')
    await flushFocus()
    expect(document.activeElement).toHaveTextContent('浙江')
    fireEvent.keyDown(document.activeElement as HTMLElement, { key: 'ArrowDown' })
    await flushFocus()
    expect(document.activeElement).toHaveTextContent('江苏')
    // 回到浙江后右键展开，焦点进入下一列
    fireEvent.keyDown(document.activeElement as HTMLElement, { key: 'ArrowUp' })
    await flushFocus()
    fireEvent.keyDown(document.activeElement as HTMLElement, { key: 'ArrowRight' })
    expect(await screen.findByText('杭州')).toBeInTheDocument()
    await flushFocus()
    expect(document.activeElement).toHaveTextContent('杭州')
  })

  it('Enter 选中当前项并关闭面板', async () => {
    const onChange = vi.fn()
    render(<LhCascader options={OPTIONS} onChange={onChange} />)
    await openPanel()
    fireEvent.click(await screen.findByText('浙江'))
    fireEvent.click(await screen.findByText('杭州'))
    fireEvent.keyDown(screen.getByText('西湖'), { key: 'Enter' })
    expect(onChange).toHaveBeenCalledWith(['zhejiang', 'hangzhou', 'xihu'], expect.anything())
  })

  it('Escape 关闭并把焦点还给触发器，回焦不重开面板', async () => {
    render(<LhCascader options={OPTIONS} />)
    const trigger = await openPanel()
    fireEvent.keyDown(screen.getByText('浙江'), { key: 'Escape' })
    // 焦点还回输入框；suppressOpenOnFocus 在同一同步块内仍生效
    expect(document.activeElement).toBe(trigger)
    fireEvent.focus(trigger)
    await waitFor(() => expect(trigger).toHaveAttribute('aria-expanded', 'false'))
  })

  it('点击外部收起', async () => {
    render(
      <div>
        <LhCascader options={OPTIONS} />
        <button type="button">别处</button>
      </div>,
    )
    await openPanel()
    fireEvent.mouseDown(screen.getByRole('button', { name: '别处' }))
    await waitFor(() =>
      expect(screen.getByRole('combobox')).toHaveAttribute('aria-expanded', 'false'),
    )
  })

  it('clearable + 有选中值时渲染清除按钮，清空触发 onChange 与 onClear', async () => {
    const onChange = vi.fn()
    const onClear = vi.fn()
    // 受控回显需要父组件同步新值，用 Harness 承接（记录回调并写回）
    function Harness() {
      const [value, setValue] = useState<(string | number)[] | undefined>([
        'zhejiang',
        'hangzhou',
        'xihu',
      ])
      return (
        <LhCascader
          options={OPTIONS}
          value={value}
          onChange={(next, nodes) => {
            onChange(next, nodes)
            setValue(next)
          }}
          onClear={onClear}
        />
      )
    }
    render(<Harness />)
    fireEvent.click(screen.getByRole('button', { name: '清空' }))
    expect(onChange).toHaveBeenCalledWith([], null)
    expect(onClear).toHaveBeenCalledOnce()
    // Harness 同步写回空值后输入框清空，清除按钮随之消失
    await waitFor(() => expect(screen.getByRole('combobox')).toHaveValue(''))
    expect(screen.queryByRole('button', { name: '清空' })).toBeNull()
  })

  it('multiple：选中以末级值数组回传、标签展示路径、Backspace 回退', async () => {
    const onChange = vi.fn()
    render(<LhCascader options={OPTIONS} multiple onChange={onChange} />)
    await openPanel()
    fireEvent.click(await screen.findByText('浙江'))
    fireEvent.click(await screen.findByText('杭州'))
    fireEvent.click(await screen.findByText('西湖'))
    expect(onChange).toHaveBeenLastCalledWith(['xihu'], null)
    // 已选 tag 显示完整路径，输入框不回显（多选用标签）
    expect(screen.getByText('浙江 / 杭州 / 西湖')).toHaveClass('lh-cascader__tag')
    expect(screen.getByRole('combobox')).toHaveValue('')
    // Backspace（输入框为空）移除最后一个已选项
    fireEvent.keyDown(screen.getByRole('combobox'), { key: 'Backspace' })
    expect(onChange).toHaveBeenLastCalledWith([], null)
  })

  it('multiple + collapseTags 折叠为一个标签 +N', async () => {
    render(<LhCascader options={OPTIONS} multiple collapseTags />)
    await openPanel()
    fireEvent.click(await screen.findByText('浙江'))
    fireEvent.click(await screen.findByText('杭州'))
    fireEvent.click(await screen.findByText('西湖'))
    // 换另一条路径
    fireEvent.click(screen.getByText('江苏'))
    fireEvent.click(await screen.findByText('南京'))
    fireEvent.click(await screen.findByText('夫子庙'))
    // 折叠后只显示首个标签，其余以 +N 呈现
    expect(screen.getAllByText(/\/ /)).toHaveLength(1)
    expect(screen.getByText('+1')).toHaveClass('lh-cascader__tag-more')  })

  it('filterable：输入关键字渲染搜索结果，点选回填路径', async () => {
    const onChange = vi.fn()
    render(<LhCascader options={OPTIONS} filterable onChange={onChange} />)
    const input = screen.getByRole('combobox')
    fireEvent.focus(input)
    fireEvent.change(input, { target: { value: '西湖' } })
    const result = await screen.findByText('西湖', {
      selector: '.lh-cascader-panel__search-item span',
    })
    expect(result.closest('.lh-cascader-panel__search-item')).toHaveTextContent(
      '浙江 / 杭州 / 西湖',
    )
    fireEvent.click(result.closest('.lh-cascader-panel__search-item') as HTMLElement)
    expect(onChange).toHaveBeenCalledWith(['zhejiang', 'hangzhou', 'xihu'], expect.anything())
    await waitFor(() => expect(input).toHaveValue('浙江 / 杭州 / 西湖'))
  })

  it('filterable：无匹配显示空文案', async () => {
    render(<LhCascader options={OPTIONS} filterable />)
    const input = screen.getByRole('combobox')
    fireEvent.change(input, { target: { value: '不存在' } })
    fireEvent.click(input.closest('.lh-cascader') as HTMLElement)
    expect(await screen.findByText('无匹配数据')).toHaveClass('lh-cascader-panel__empty')
  })

  it('disabled 不展开', () => {
    render(<LhCascader options={OPTIONS} disabled value={['xihu']} />)
    fireEvent.click(screen.getByRole('combobox').closest('.lh-cascader') as HTMLElement)
    expect(screen.queryByRole('dialog')).toBeNull()
    expect(screen.getByRole('combobox').closest('.lh-cascader')).toHaveClass(
      'lh-cascader--disabled',
    )
  })

  it('readonly 不展开', () => {
    render(<LhCascader options={OPTIONS} readonly />)
    fireEvent.click(screen.getByRole('combobox').closest('.lh-cascader') as HTMLElement)
    expect(screen.queryByRole('dialog')).toBeNull()
  })

  it('size 变体类名', () => {
    render(<LhCascader options={OPTIONS} size="large" />)
    expect(screen.getByRole('combobox').closest('.lh-cascader')).toHaveClass('lh-cascader--large')
  })

  it('itemConfig 自定义字段别名生效', async () => {
    const onChange = vi.fn()
    const custom = [
      {
        id: 'zj',
        name: '浙江',
        kids: [{ id: 'hz', name: '杭州' }],
      },
    ]
    render(
      <LhCascader
        options={custom as unknown as LhCascaderNode[]}
        itemConfig={{ value: 'id', label: 'name', children: 'kids' }}
        onChange={onChange}
      />,
    )
    await openPanel()
    fireEvent.click(await screen.findByText('浙江'))
    fireEvent.click(await screen.findByText('杭州'))
    expect(onChange).toHaveBeenCalledWith(['zj', 'hz'], expect.anything())
  })
})
