import { describe, it, expect, vi } from 'vitest'
import { useState } from 'react'
import { render, screen, fireEvent, waitFor, act } from '@testing-library/react'
import { LhTreeSelect } from '../../src/components/tree-select'
import type { LhTreeSelectInstance } from '../../src/components/tree-select'
import type { LhTreeNode } from '../../src/components/tree-select'

const DATA: LhTreeNode[] = [
  {
    key: 'frontend',
    label: '前端',
    children: [
      { key: 'vue', label: 'Vue' },
      { key: 'react', label: 'React' },
    ],
  },
  {
    key: 'backend',
    label: '后端',
    children: [{ key: 'node', label: 'Node' }],
  },
]

/** 打开面板（点击触发器按钮），返回触发器 */
async function openPanel() {
  const trigger = screen.getByRole('button', { name: '树选择' })
  fireEvent.click(trigger)
  await screen.findByRole('listbox')
  return trigger
}

/** 多选受控 Harness：onChange 写回 value 模拟真实受控链路 */
function MultipleHarness({ onChange }: { onChange: (value: string[]) => void }) {
  const [value, setValue] = useState<string[]>([])
  return (
    <LhTreeSelect
      data={DATA}
      multiple
      value={value}
      onChange={(next) => {
        const nextKeys = Array.isArray(next) ? next : []
        onChange(nextKeys)
        setValue(nextKeys)
      }}
    />
  )
}

describe('LhTreeSelect', () => {
  it('渲染真实 button 触发器与占位文案（语言包兜底）', () => {
    render(<LhTreeSelect data={DATA} />)
    const trigger = screen.getByRole('button', { name: '树选择' })
    expect(trigger).toHaveClass('lh-tree-select__trigger')
    expect(trigger).toHaveAttribute('aria-expanded', 'false')
    expect(trigger).toHaveAttribute('aria-haspopup', 'tree')
    expect(screen.getByText('请选择')).toHaveClass('lh-tree-select__placeholder')
  })

  it('点击展开面板（listbox + 树语义 + 一级节点），箭头旋转', async () => {
    render(<LhTreeSelect data={DATA} />)
    const trigger = await openPanel()
    expect(trigger).toHaveAttribute('aria-expanded', 'true')
    const panel = screen.getByRole('listbox')
    expect(panel).toHaveClass('lh-tree-select__panel')
    const tree = panel.querySelector('[role="tree"]')
    expect(tree).not.toBeNull()
    // 一级节点全部可见（默认全部收起）
    expect(tree!.querySelectorAll('.lh-tree-node')).toHaveLength(2)
    expect(trigger.querySelector('.lh-tree-select__arrow--open')).not.toBeNull()
  })

  it('单选：非叶子节点首次点击只展开不选中（不触发 onChange）', async () => {
    const onChange = vi.fn()
    render(<LhTreeSelect data={DATA} onChange={onChange} />)
    await openPanel()
    fireEvent.click(screen.getByText('前端'))
    expect(await screen.findByText('Vue')).toBeInTheDocument()
    expect(onChange).not.toHaveBeenCalled()
    // 面板保持展开
    expect(screen.getByRole('button', { name: '树选择' })).toHaveAttribute(
      'aria-expanded',
      'true',
    )
  })

  it('单选：点击叶节点触发 onChange 并收起，已展开的父节点再点可选中', async () => {
    const onChange = vi.fn()
    render(<LhTreeSelect data={DATA} onChange={onChange} />)
    await openPanel()
    // 首次点父节点：只展开
    fireEvent.click(screen.getByText('前端'))
    await screen.findByText('Vue')
    // 点叶节点：选中并关闭
    fireEvent.click(screen.getByText('Vue'))
    expect(onChange).toHaveBeenCalledWith('vue')
    await waitFor(() =>
      expect(screen.getByRole('button', { name: '树选择' })).toHaveAttribute(
        'aria-expanded',
        'false',
      ),
    )
    // 重开后已展开的父节点再点：选中并关闭（展开手势 / 选中手势区分）
    fireEvent.click(screen.getByRole('button', { name: '树选择' }))
    await screen.findByRole('listbox')
    fireEvent.click(screen.getByText('前端'))
    expect(onChange).toHaveBeenLastCalledWith('frontend')
    await waitFor(() =>
      expect(screen.getByRole('button', { name: '树选择' })).toHaveAttribute(
        'aria-expanded',
        'false',
      ),
    )
  })

  it('受控回显：单选显示 label，多选按「、」连接', () => {
    const { rerender } = render(<LhTreeSelect data={DATA} value="vue" />)
    expect(screen.getByText('Vue')).toHaveClass('lh-tree-select__value')
    rerender(<LhTreeSelect data={DATA} value={['vue', 'react']} multiple />)
    expect(screen.getByText('Vue、React')).toHaveClass('lh-tree-select__value')
  })

  it('多选：勾选父节点级联全部后代，面板保持展开', async () => {
    const onChange = vi.fn()
    render(<MultipleHarness onChange={onChange} />)
    await openPanel()
    const checkboxes = screen.getAllByRole('checkbox')
    expect(checkboxes).toHaveLength(2)
    fireEvent.click(checkboxes[0])
    expect(onChange).toHaveBeenCalledWith(['frontend', 'vue', 'react'])
    // 面板保持展开，可继续勾选
    expect(screen.getByRole('button', { name: '树选择' })).toHaveAttribute(
      'aria-expanded',
      'true',
    )
  })

  it('多选：受控值回灌勾选态（部分勾选为 mixed 半选）', async () => {
    render(<LhTreeSelect data={DATA} multiple value={['vue']} />)
    await openPanel()
    // 部分勾选的父节点为半选
    const indeterminate = document.querySelector('.lh-tree-node__checkbox--indeterminate')
    expect(indeterminate).toHaveAttribute('aria-checked', 'mixed')
    // 展开父级子树，让已勾选的后代可见
    fireEvent.click(screen.getByText('前端'))
    const checked = document.querySelector('.lh-tree-node__checkbox--checked')
    expect(checked).toHaveAttribute('aria-checked', 'true')
  })

  it('Escape 关闭面板并把焦点还给触发器', async () => {
    render(<LhTreeSelect data={DATA} />)
    const trigger = await openPanel()
    fireEvent.keyDown(trigger, { key: 'Escape' })
    await waitFor(() => expect(trigger).toHaveAttribute('aria-expanded', 'false'))
    expect(document.activeElement).toBe(trigger)
  })

  it('面板内树节点支持上下键移动焦点（APG tree pattern）', async () => {
    render(<LhTreeSelect data={DATA} />)
    await openPanel()
    const tree = screen.getByRole('listbox').querySelector('[role="tree"]')!
    // 首个可 Tab 项为一级首节点，ArrowDown 下移到第二个
    fireEvent.keyDown(tree, { key: 'ArrowDown' })
    expect(document.activeElement).toHaveTextContent('后端')
    fireEvent.keyDown(document.activeElement as HTMLElement, { key: 'ArrowUp' })
    expect(document.activeElement).toHaveTextContent('前端')
  })

  it('点击外部收起', async () => {
    render(
      <div>
        <LhTreeSelect data={DATA} />
        <button type="button">别处</button>
      </div>,
    )
    await openPanel()
    fireEvent.mouseDown(screen.getByRole('button', { name: '别处' }))
    await waitFor(() =>
      expect(screen.getByRole('button', { name: '树选择' })).toHaveAttribute(
        'aria-expanded',
        'false',
      ),
    )
  })

  it('disabled 不展开且带 --disabled 修饰类', async () => {
    render(<LhTreeSelect data={DATA} disabled />)
    const trigger = screen.getByRole('button', { name: '树选择' })
    expect(trigger).toBeDisabled()
    fireEvent.click(trigger)
    expect(screen.queryByRole('listbox')).toBeNull()
    expect(trigger.closest('.lh-tree-select')).toHaveClass('lh-tree-select--disabled')
  })

  it('teleported=false 面板就地渲染（不挂到 body）', async () => {
    const { container } = render(<LhTreeSelect data={DATA} teleported={false} />)
    fireEvent.click(screen.getByRole('button', { name: '树选择' }))
    await screen.findByRole('listbox')
    expect(container.querySelector('.lh-tree-select__panel')).not.toBeNull()
  })

  it('ref 暴露 open / close / clear（命令式 API）', async () => {
    const onChange = vi.fn()
    const ref = { current: null as LhTreeSelectInstance | null }
    const { unmount } = render(
      <LhTreeSelect ref={ref} data={DATA} defaultValue="vue" onChange={onChange} />,
    )
    expect(screen.getByText('Vue')).toHaveClass('lh-tree-select__value')
    // 命令式 API 的状态更新包进 act，避免 act 告警
    act(() => {
      ref.current!.open()
    })
    await screen.findByRole('listbox')
    act(() => {
      ref.current!.close()
    })
    await waitFor(() =>
      expect(screen.getByRole('button', { name: '树选择' })).toHaveAttribute(
        'aria-expanded',
        'false',
      ),
    )
    act(() => {
      ref.current!.clear()
    })
    // 单选清空回 undefined，回显退回占位文案
    expect(onChange).toHaveBeenCalledWith(undefined)
    await waitFor(() =>
      expect(screen.getByText('请选择')).toHaveClass('lh-tree-select__placeholder'),
    )
    unmount()
  })
})
