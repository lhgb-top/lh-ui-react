import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { LhTree } from '@/components/tree'
import type { LhTreeNode } from '@/components/tree'

/** 基础树数据（「运维」禁用） */
const treeData: LhTreeNode[] = [
  {
    key: 'a',
    label: '前端',
    children: [
      { key: 'a-1', label: 'Vue' },
      { key: 'a-2', label: 'React' },
    ],
  },
  { key: 'b', label: '后端', children: [{ key: 'b-1', label: 'Node' }] },
  { key: 'c', label: '运维', disabled: true },
]

/** 受控示例数据 */
const ctrlData: LhTreeNode[] = [
  {
    key: 'x',
    label: '设计',
    children: [
      { key: 'x-1', label: '色彩' },
      { key: 'x-2', label: '字体' },
    ],
  },
  { key: 'y', label: '工程' },
]

function node(container: HTMLElement, key: string): HTMLElement {
  return container.querySelector(`[data-tree-key="${key}"]`)!
}

function arrow(container: HTMLElement, key: string): HTMLElement {
  return node(container, key).querySelector('.lh-tree-node__arrow')!
}

function checkbox(container: HTMLElement, key: string): HTMLElement {
  return node(container, key).querySelector('.lh-tree-node__checkbox')!
}

describe('LhTree', () => {
  it('渲染根类名与节点结构（箭头 / 占位符 / 标签）', () => {
    const { container } = render(<LhTree data={treeData} defaultExpandedKeys={['a']} />)
    expect(container.querySelector('.lh-tree')).not.toBeNull()
    // 可见节点：a、a-1、a-2（a 展开）+ b（收起）+ c = 5
    expect(container.querySelectorAll('.lh-tree-node')).toHaveLength(5)
    // 非叶子有箭头，叶子有等宽占位符
    expect(node(container, 'a').querySelector('.lh-tree-node__arrow')).not.toBeNull()
    expect(node(container, 'a-1').querySelector('.lh-tree-node__placeholder')).not.toBeNull()
    expect(node(container, 'a-1').querySelector('.lh-tree-node__label')).toHaveTextContent('Vue')
  })

  it('层级缩进与 aria-level（根为 1，逐层递增）', () => {
    const { container } = render(<LhTree data={treeData} defaultExpandedKeys={['a']} />)
    expect(node(container, 'a').getAttribute('aria-level')).toBe('1')
    expect(node(container, 'a').getAttribute('role')).toBe('treeitem')
    expect(node(container, 'a').style.paddingInlineStart).toBe('8px')
    expect(node(container, 'a-1').getAttribute('aria-level')).toBe('2')
    expect(node(container, 'a-1').style.paddingInlineStart).toBe('26px')
  })

  it('defaultExpandedKeys 非受控展开，点节点切换展开/收起', () => {
    const onExpand = vi.fn()
    const { container } = render(
      <LhTree data={treeData} defaultExpandedKeys={['a']} onExpand={onExpand} />,
    )
    // a 展开且子节点可见；b 收起
    expect(node(container, 'a').getAttribute('aria-expanded')).toBe('true')
    expect(node(container, 'a').className).toContain('lh-tree-node--expanded')
    expect(node(container, 'a-1')).not.toBeNull()
    expect(container.querySelector('[data-tree-key="b-1"]')).toBeNull()

    // 点击节点（expandOnClickNode 默认开启）收起
    fireEvent.click(screen.getByText('前端'))
    expect(node(container, 'a').getAttribute('aria-expanded')).toBe('false')
    expect(container.querySelector('[data-tree-key="a-1"]')).toBeNull()
    expect(onExpand).toHaveBeenLastCalledWith('a', false)

    // 点击箭头再展开
    fireEvent.click(arrow(container, 'a'))
    expect(node(container, 'a').getAttribute('aria-expanded')).toBe('true')
    expect(onExpand).toHaveBeenLastCalledWith('a', true)
  })

  it('expandOnClickNode=false 时点节点只选中不展开', () => {
    const { container } = render(
      <LhTree data={treeData} expandOnClickNode={false} onExpand={vi.fn()} />,
    )
    fireEvent.click(screen.getByText('前端'))
    expect(node(container, 'a').getAttribute('aria-expanded')).toBe('false')
    expect(container.querySelector('[data-tree-key="a-1"]')).toBeNull()
    expect(node(container, 'a').className).toContain('lh-tree-node--selected')
  })

  it('单选：点击节点替换选中，onSelect 抛出键与节点', () => {
    const onSelect = vi.fn()
    const { container } = render(
      <LhTree data={treeData} defaultExpandedKeys={['a', 'b']} onSelect={onSelect} />,
    )
    fireEvent.click(screen.getByText('Vue'))
    expect(node(container, 'a-1').className).toContain('lh-tree-node--selected')
    expect(node(container, 'a-1').getAttribute('aria-selected')).toBe('true')
    fireEvent.click(screen.getByText('Node'))
    // 单选替换：前一个取消
    expect(node(container, 'a-1').className).not.toContain('lh-tree-node--selected')
    expect(node(container, 'b-1').className).toContain('lh-tree-node--selected')
    expect(onSelect).toHaveBeenLastCalledWith('b-1', treeData[1].children![0])
  })

  it('multiple 多选：点击切换选中', () => {
    const { container } = render(
      <LhTree data={treeData} multiple defaultExpandedKeys={['a', 'b']} />,
    )
    fireEvent.click(screen.getByText('Vue'))
    fireEvent.click(screen.getByText('React'))
    expect(node(container, 'a-1').className).toContain('lh-tree-node--selected')
    expect(node(container, 'a-2').className).toContain('lh-tree-node--selected')
    // 再次点击取消
    fireEvent.click(screen.getByText('Vue'))
    expect(node(container, 'a-1').className).not.toContain('lh-tree-node--selected')
  })

  it('showCheckbox 级联：勾父全选后代，取消部分后父级半选', () => {
    const onCheck = vi.fn()
    const { container } = render(
      <LhTree data={treeData} showCheckbox defaultExpandedKeys={['a', 'b']} onCheck={onCheck} />,
    )
    expect(container.querySelector('.lh-tree')?.className).toContain('lh-tree--checkbox')
    // 勾选父级 a：a 与全部后代 checked
    fireEvent.click(checkbox(container, 'a'))
    expect(checkbox(container, 'a').className).toContain('lh-tree-node__checkbox--checked')
    expect(checkbox(container, 'a').getAttribute('aria-checked')).toBe('true')
    expect(checkbox(container, 'a-1').className).toContain('lh-tree-node__checkbox--checked')
    expect(checkbox(container, 'a-2').className).toContain('lh-tree-node__checkbox--checked')
    expect(onCheck).toHaveBeenCalled()

    // 取消 a-1：a 变半选（aria-checked=mixed）
    fireEvent.click(checkbox(container, 'a-1'))
    const aBox = checkbox(container, 'a')
    expect(aBox.className).toContain('lh-tree-node__checkbox--indeterminate')
    expect(aBox.getAttribute('aria-checked')).toBe('mixed')
    // 全部取消后回到 unchecked
    fireEvent.click(checkbox(container, 'a-2'))
    expect(aBox.className).toContain('lh-tree-node__checkbox--unchecked')
    expect(aBox.getAttribute('aria-checked')).toBe('false')
  })

  it('checkStrictly 父子不联动：勾选只作用自身', () => {
    const { container } = render(
      <LhTree data={treeData} showCheckbox checkStrictly defaultExpandedKeys={['a']} />,
    )
    fireEvent.click(checkbox(container, 'a-1'))
    expect(checkbox(container, 'a-1').className).toContain('lh-tree-node__checkbox--checked')
    // 父级不联动、无半选
    expect(checkbox(container, 'a').className).toContain('lh-tree-node__checkbox--unchecked')
    expect(checkbox(container, 'a').getAttribute('aria-checked')).toBe('false')
  })

  it('勾选框点击不触发节点选中（stopPropagation）', () => {
    const onSelect = vi.fn()
    const { container } = render(
      <LhTree data={treeData} showCheckbox defaultExpandedKeys={['a']} onSelect={onSelect} />,
    )
    fireEvent.click(checkbox(container, 'a-1'))
    expect(onSelect).not.toHaveBeenCalled()
    expect(node(container, 'a-1').className).not.toContain('lh-tree-node--selected')
  })

  it('禁用节点不可选中、不参与级联', () => {
    const onCheck = vi.fn()
    const { container } = render(
      <LhTree data={treeData} showCheckbox defaultExpandedKeys={['a', 'b']} onCheck={onCheck} />,
    )
    // 禁用节点点击无效
    fireEvent.click(screen.getByText('运维'))
    expect(node(container, 'c').className).toContain('lh-tree-node--disabled')
    expect(node(container, 'c').className).not.toContain('lh-tree-node--selected')
    expect(node(container, 'c').getAttribute('aria-disabled')).toBe('true')
    // 勾选可用父级 b：级联只覆盖非禁用后代（b-1）
    fireEvent.click(checkbox(container, 'b'))
    expect(checkbox(container, 'b').className).toContain('lh-tree-node__checkbox--checked')
    expect(checkbox(container, 'b-1').className).toContain('lh-tree-node__checkbox--checked')
    // 禁用节点勾选框点击无效
    fireEvent.click(checkbox(container, 'c'))
    expect(checkbox(container, 'c').className).toContain('lh-tree-node__checkbox--unchecked')
  })

  it('disabled 整树：点击、勾选、键盘全部失效', () => {
    const onSelect = vi.fn()
    const onExpand = vi.fn()
    const { container } = render(
      <LhTree
        data={treeData}
        disabled
        defaultExpandedKeys={['a']}
        onSelect={onSelect}
        onExpand={onExpand}
      />,
    )
    fireEvent.click(screen.getByText('Vue'))
    fireEvent.click(arrow(container, 'a'))
    fireEvent.keyDown(container.querySelector('.lh-tree')!, { key: 'ArrowDown' })
    expect(onSelect).not.toHaveBeenCalled()
    expect(onExpand).not.toHaveBeenCalled()
    expect(node(container, 'a').className).not.toContain('lh-tree-node--selected')
  })

  it('受控模式：传键组即受控，onXxxChange 抛出新键组', () => {
    const onSelectedKeysChange = vi.fn()
    const onCheckedKeysChange = vi.fn()
    const { container, rerender } = render(
      <LhTree
        data={ctrlData}
        showCheckbox
        expandedKeys={['x']}
        selectedKeys={['x']}
        checkedKeys={['x-1']}
        onSelectedKeysChange={onSelectedKeysChange}
        onCheckedKeysChange={onCheckedKeysChange}
      />,
    )
    // 初始受控态：x 展开 + 选中，x-1 勾选
    expect(node(container, 'x').getAttribute('aria-expanded')).toBe('true')
    expect(node(container, 'x').className).toContain('lh-tree-node--selected')
    expect(checkbox(container, 'x-1').className).toContain('lh-tree-node__checkbox--checked')

    // 点击 y：回调抛出，但受控值未回灌前选中不变
    fireEvent.click(screen.getByText('工程'))
    expect(onSelectedKeysChange).toHaveBeenCalledWith(['y'])
    expect(node(container, 'y').className).not.toContain('lh-tree-node--selected')

    // 勾选 x-2：级联回溯让父级 x 进入勾选键组
    fireEvent.click(checkbox(container, 'x-2'))
    expect(onCheckedKeysChange).toHaveBeenCalledWith(['x-1', 'x-2', 'x'])

    // 外部回灌后生效
    rerender(
      <LhTree
        data={ctrlData}
        expandedKeys={['x']}
        selectedKeys={['y']}
        checkedKeys={['x-1']}
        onSelectedKeysChange={onSelectedKeysChange}
        onCheckedKeysChange={onCheckedKeysChange}
      />,
    )
    expect(node(container, 'y').className).toContain('lh-tree-node--selected')
    expect(node(container, 'x').className).not.toContain('lh-tree-node--selected')
  })

  it('键盘：ArrowDown/Up 移动焦点并跳过禁用，Enter 激活', () => {
    const { container } = render(<LhTree data={treeData} defaultExpandedKeys={['a', 'b']} />)
    const root = container.querySelector('.lh-tree')!
    // roving tabindex：首个可用项为 0，其余 -1
    expect(node(container, 'a').getAttribute('tabindex')).toBe('0')
    expect(node(container, 'a-1').getAttribute('tabindex')).toBe('-1')
    expect(node(container, 'c').getAttribute('tabindex')).toBe('-1')

    // ↓：a → a-1（焦点类 + 真实 DOM focus）
    fireEvent.keyDown(root, { key: 'ArrowDown' })
    expect(node(container, 'a-1').className).toContain('lh-tree-node--focused')
    expect(document.activeElement).toBe(node(container, 'a-1'))
    // ↓ 继续走到末个可用项 b-1（禁用节点 c 不挡路）
    fireEvent.keyDown(root, { key: 'ArrowDown' })
    fireEvent.keyDown(root, { key: 'ArrowDown' })
    fireEvent.keyDown(root, { key: 'ArrowDown' })
    expect(node(container, 'b-1').className).toContain('lh-tree-node--focused')
    // ↓ 在末项循环回绕到首项 a
    fireEvent.keyDown(root, { key: 'ArrowDown' })
    expect(node(container, 'a').className).toContain('lh-tree-node--focused')
    // ↑ 从首项回绕到末项 b-1
    fireEvent.keyDown(root, { key: 'ArrowUp' })
    expect(node(container, 'b-1').className).toContain('lh-tree-node--focused')

    // Enter 激活当前焦点项 b-1
    fireEvent.keyDown(root, { key: 'Enter' })
    expect(node(container, 'b-1').className).toContain('lh-tree-node--selected')
  })

  it('键盘：Space 勾选（showCheckbox）或激活，→/← 展开收起，Home/End 首末', () => {
    const { container } = render(
      <LhTree data={treeData} showCheckbox defaultExpandedKeys={['a']} />,
    )
    const root = container.querySelector('.lh-tree')!
    // Space 勾选当前焦点项 a（级联到后代）
    fireEvent.keyDown(root, { key: ' ' })
    expect(checkbox(container, 'a').className).toContain('lh-tree-node__checkbox--checked')

    // ↓×3 走到 b（b 收起时其子不可见）
    fireEvent.keyDown(root, { key: 'ArrowDown' })
    fireEvent.keyDown(root, { key: 'ArrowDown' })
    fireEvent.keyDown(root, { key: 'ArrowDown' })
    expect(node(container, 'b').className).toContain('lh-tree-node--focused')
    fireEvent.keyDown(root, { key: 'ArrowRight' })
    expect(node(container, 'b').getAttribute('aria-expanded')).toBe('true')
    expect(node(container, 'b-1')).not.toBeNull()

    // ← 收起 b
    fireEvent.keyDown(root, { key: 'ArrowLeft' })
    expect(node(container, 'b').getAttribute('aria-expanded')).toBe('false')

    // End 跳到末个可用项（b），Home 回到首项（a）
    fireEvent.keyDown(root, { key: 'End' })
    expect(node(container, 'b').className).toContain('lh-tree-node--focused')
    fireEvent.keyDown(root, { key: 'Home' })
    expect(node(container, 'a').className).toContain('lh-tree-node--focused')
  })

  it('懒加载：resolve 后子节点挂载并自动展开，onNodeLoad 抛出', async () => {
    const onNodeLoad = vi.fn()
    const load = vi.fn(
      (_node: LhTreeNode, resolve: (children: LhTreeNode[]) => void): void => {
        setTimeout(() => {
          resolve([{ key: 'lazy-1', label: '子节点一', isLeaf: true }])
        }, 0)
      },
    )
    const { container } = render(
      <LhTree
        data={[{ key: 'lazy', label: '点我加载', isLeaf: false }]}
        lazy
        load={load}
        onNodeLoad={onNodeLoad}
      />,
    )
    // 未加载时不显示子节点；箭头点击后进入 loading
    expect(container.querySelector('[data-tree-key="lazy-1"]')).toBeNull()
    fireEvent.click(arrow(container, 'lazy'))
    expect(arrow(container, 'lazy').className).toContain('lh-tree-node__arrow--loading')
    expect(load).toHaveBeenCalledTimes(1)

    await waitFor(() => {
      expect(container.querySelector('[data-tree-key="lazy-1"]')).not.toBeNull()
    })
    // 加载完成：loading 消失、节点自动展开、回调抛出
    expect(arrow(container, 'lazy').className).not.toContain('lh-tree-node__arrow--loading')
    expect(node(container, 'lazy').getAttribute('aria-expanded')).toBe('true')
    expect(onNodeLoad).toHaveBeenCalledTimes(1)
  })

  it('懒加载：reject 取消 loading 且不展开', async () => {
    const load = vi.fn(
      (
        _node: LhTreeNode,
        _resolve: (children: LhTreeNode[]) => void,
        reject: (reason?: unknown) => void,
      ): void => {
        setTimeout(() => reject(new Error('nothing to load')), 0)
      },
    )
    const { container } = render(
      <LhTree
        data={[{ key: 'lazy', label: '点我加载', isLeaf: false }]}
        lazy
        load={load}
      />,
    )
    fireEvent.click(arrow(container, 'lazy'))
    await waitFor(() => {
      expect(arrow(container, 'lazy').className).not.toContain('lh-tree-node__arrow--loading')
    })
    expect(container.querySelector('[data-tree-key="lazy-1"]')).toBeNull()
    expect(node(container, 'lazy').getAttribute('aria-expanded')).toBe('false')
  })

  it('空数据渲染空态（renderEmpty 可自定义）', () => {
    const { container } = render(<LhTree data={[]} />)
    expect(container.querySelector('.lh-tree__empty')).toHaveTextContent('暂无数据')
    const { container: container2 } = render(<LhTree data={[]} renderEmpty={() => '没有节点'} />)
    expect(container2.querySelector('.lh-tree__empty')).toHaveTextContent('没有节点')
  })

  it('renderNode 自定义节点渲染，返回 null 回退默认标签', () => {
    const { container } = render(
      <LhTree
        data={treeData}
        defaultExpandedKeys={['a']}
        renderNode={({ node, level }) =>
          node.key === 'a-1' ? <strong>自定义{level}</strong> : null
        }
      />,
    )
    // core 契约 level 从 0 起（a 为 0，a-1 为 1），与缩进公式 level*18+8 同参
    expect(node(container, 'a-1').querySelector('strong')).toHaveTextContent('自定义1')
    expect(node(container, 'a').querySelector('.lh-tree-node__label')).toHaveTextContent('前端')
  })

  it('sx 落根元素行内样式', () => {
    const { container } = render(<LhTree data={treeData} sx={{ m: '8px' }} />)
    expect(container.querySelector('.lh-tree')).toHaveStyle({ margin: '8px' })
  })

  it('aria 属性全量暴露（aria-multiselectable / aria-disabled）', () => {
    const { container } = render(<LhTree data={treeData} showCheckbox />)
    expect(container.querySelector('.lh-tree')?.getAttribute('aria-multiselectable')).toBe('true')
    expect(node(container, 'c').getAttribute('aria-disabled')).toBe('true')
    expect(node(container, 'a').getAttribute('aria-disabled')).toBeNull()
  })
})
