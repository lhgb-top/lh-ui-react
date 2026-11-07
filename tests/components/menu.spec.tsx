import { describe, it, expect, vi } from 'vitest'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { LhMenu, LhMenuItem, LhSubMenu, LhMenuItemGroup } from '@/components/menu'

describe('LhMenu', () => {
  it('渲染垂直菜单根与叶子项', () => {
    const { container } = render(
      <LhMenu>
        <LhMenuItem index="a">导航一</LhMenuItem>
        <LhMenuItem index="b">导航二</LhMenuItem>
      </LhMenu>,
    )
    const root = container.querySelector('.lh-menu')
    expect(root).not.toBeNull()
    expect(root).toHaveClass('lh-menu--vertical')
    expect(root).toHaveAttribute('role', 'menu')
    const items = container.querySelectorAll('.lh-menu-item')
    expect(items).toHaveLength(2)
    expect(items[0]).toHaveAttribute('role', 'menuitem')
  })

  it('horizontal 模式输出 menubar 语义与修饰类', () => {
    const { container } = render(
      <LhMenu mode="horizontal">
        <LhMenuItem index="a">导航一</LhMenuItem>
      </LhMenu>,
    )
    expect(container.querySelector('.lh-menu')).toHaveClass('lh-menu--horizontal')
    expect(container.querySelector('.lh-menu')).toHaveAttribute('role', 'menubar')
  })

  it('点击叶子项激活（非受控）', () => {
    const { container } = render(
      <LhMenu>
        <LhMenuItem index="a">导航一</LhMenuItem>
        <LhMenuItem index="b">导航二</LhMenuItem>
      </LhMenu>,
    )
    fireEvent.click(screen.getByText('导航二'))
    expect(container.querySelectorAll('.lh-menu-item')[1]).toHaveClass('lh-menu-item--active')
    expect(container.querySelectorAll('.lh-menu-item')[0]).not.toHaveClass('lh-menu-item--active')
  })

  it('受控模式：value 决定激活项，点击只抛 onSelect 不改视图', () => {
    const onSelect = vi.fn()
    const { container, rerender } = render(
      <LhMenu value="b" onSelect={onSelect}>
        <LhMenuItem index="a">导航一</LhMenuItem>
        <LhMenuItem index="b">导航二</LhMenuItem>
      </LhMenu>,
    )
    expect(container.querySelector('.lh-menu-item--active')).toHaveTextContent('导航二')
    fireEvent.click(screen.getByText('导航一'))
    expect(onSelect).toHaveBeenCalledWith('a', ['a'])
    // 受控：外部未更新 value，仍停在导航二
    expect(container.querySelector('.lh-menu-item--active')).toHaveTextContent('导航二')
    rerender(
      <LhMenu value="a" onSelect={onSelect}>
        <LhMenuItem index="a">导航一</LhMenuItem>
        <LhMenuItem index="b">导航二</LhMenuItem>
      </LhMenu>,
    )
    expect(container.querySelector('.lh-menu-item--active')).toHaveTextContent('导航一')
  })

  it('defaultValue 非受控默认激活', () => {
    const { container } = render(
      <LhMenu defaultValue="b">
        <LhMenuItem index="a">导航一</LhMenuItem>
        <LhMenuItem index="b">导航二</LhMenuItem>
      </LhMenu>,
    )
    expect(container.querySelector('.lh-menu-item--active')).toHaveTextContent('导航二')
  })

  it('disabled 项不可激活，输出 aria-disabled 与 tabindex -1', () => {
    const onSelect = vi.fn()
    const { container } = render(
      <LhMenu onSelect={onSelect}>
        <LhMenuItem index="a">导航一</LhMenuItem>
        <LhMenuItem index="b" disabled>
          导航二（禁用）
        </LhMenuItem>
      </LhMenu>,
    )
    const items = container.querySelectorAll('.lh-menu-item')
    expect(items[1]).toHaveClass('lh-menu-item--disabled')
    expect(items[1]).toHaveAttribute('aria-disabled', 'true')
    expect(items[1]).toHaveAttribute('tabindex', '-1')
    fireEvent.click(items[1]!)
    expect(onSelect).not.toHaveBeenCalled()
  })

  it('子菜单内联展开：点击标题切换 aria-expanded 与 aria-hidden', () => {
    const { container } = render(
      <LhMenu>
        <LhSubMenu index="s1" title="作品管理">
          <LhMenuItem index="s1-1">作品列表</LhMenuItem>
        </LhSubMenu>
      </LhMenu>,
    )
    const title = screen.getByText('作品管理')
    const subMenu = title.closest('.lh-sub-menu')!
    const inline = container.querySelector('.lh-sub-menu__inline')!
    // 内联面板恒渲染，收起时 aria-hidden 移出无障碍树
    expect(inline).toHaveAttribute('aria-hidden', 'true')
    expect(title).toHaveAttribute('aria-expanded', 'false')
    fireEvent.click(title)
    expect(subMenu).toHaveClass('lh-sub-menu--opened')
    expect(title).toHaveAttribute('aria-expanded', 'true')
    expect(inline).toHaveAttribute('aria-hidden', 'false')
    expect(inline.querySelector('.lh-menu-item')).toHaveTextContent('作品列表')
  })

  it('uniqueOpened 手风琴：同时只展开一个，再次点击允许零开', () => {
    const { container } = render(
      <LhMenu uniqueOpened>
        <LhSubMenu index="s1" title="子菜单一" />
        <LhSubMenu index="s2" title="子菜单二" />
      </LhMenu>,
    )
    const titles = container.querySelectorAll('.lh-sub-menu__title')
    fireEvent.click(titles[0]!)
    expect(container.querySelectorAll('.lh-sub-menu')[0]).toHaveClass('lh-sub-menu--opened')
    fireEvent.click(titles[1]!)
    expect(container.querySelectorAll('.lh-sub-menu')[0]).not.toHaveClass('lh-sub-menu--opened')
    expect(container.querySelectorAll('.lh-sub-menu')[1]).toHaveClass('lh-sub-menu--opened')
    // 再次点击收起，允许零开
    fireEvent.click(titles[1]!)
    expect(container.querySelectorAll('.lh-sub-menu')[1]).not.toHaveClass('lh-sub-menu--opened')
  })

  it('openeds 受控：切换只抛 onOpen / onClose / onOpenedsChange，视图随外部', () => {
    const onOpen = vi.fn()
    const onClose = vi.fn()
    const onOpenedsChange = vi.fn()
    const { container, rerender } = render(
      <LhMenu openeds={[]} onOpen={onOpen} onClose={onClose} onOpenedsChange={onOpenedsChange}>
        <LhSubMenu index="s1" title="子菜单一" />
      </LhMenu>,
    )
    fireEvent.click(screen.getByText('子菜单一'))
    expect(onOpen).toHaveBeenCalledWith('s1', ['s1'])
    expect(onOpenedsChange).toHaveBeenCalledWith(['s1'])
    // 受控：外部未更新 openeds，仍收起
    expect(container.querySelector('.lh-sub-menu')).not.toHaveClass('lh-sub-menu--opened')
    rerender(
      <LhMenu openeds={['s1']} onOpen={onOpen} onClose={onClose} onOpenedsChange={onOpenedsChange}>
        <LhSubMenu index="s1" title="子菜单一" />
      </LhMenu>,
    )
    expect(container.querySelector('.lh-sub-menu')).toHaveClass('lh-sub-menu--opened')
    fireEvent.click(screen.getByText('子菜单一'))
    expect(onClose).toHaveBeenCalledWith('s1', ['s1'])
  })

  it('点击子菜单内的项：onSelect 抛完整 indexPath', () => {
    const onSelect = vi.fn()
    render(
      <LhMenu defaultOpeneds={['s1']} onSelect={onSelect}>
        <LhSubMenu index="s1" title="作品管理">
          <LhMenuItem index="s1-1">作品列表</LhMenuItem>
        </LhSubMenu>
      </LhMenu>,
    )
    fireEvent.click(screen.getByText('作品列表'))
    expect(onSelect).toHaveBeenCalledWith('s1-1', ['s1', 's1-1'])
  })

  it('Enter 键激活叶子项', () => {
    const onSelect = vi.fn()
    const { container } = render(
      <LhMenu onSelect={onSelect}>
        <LhMenuItem index="a">导航一</LhMenuItem>
      </LhMenu>,
    )
    fireEvent.keyDown(container.querySelector('.lh-menu-item')!, { key: 'Enter' })
    expect(onSelect).toHaveBeenCalledWith('a', ['a'])
    expect(container.querySelector('.lh-menu-item--active')).toHaveTextContent('导航一')
  })

  it('↑/↓ 跨边界焦点遍历：跳过收起面板内的项与禁用项', () => {
    const { container } = render(
      <LhMenu>
        <LhMenuItem index="a">导航一</LhMenuItem>
        <LhSubMenu index="s1" title="子菜单一">
          <LhMenuItem index="s1-1">面板内项</LhMenuItem>
        </LhSubMenu>
        <LhMenuItem index="b" disabled>
          导航二（禁用）
        </LhMenuItem>
        <LhMenuItem index="c">导航三</LhMenuItem>
      </LhMenu>,
    )
    const items = container.querySelectorAll('[role="menuitem"]')
    // DOM 序：导航一 / 子菜单标题 / 面板内项（收起被 aria-hidden 排除）/ 禁用的导航二 / 导航三
    expect(items).toHaveLength(5)
    fireEvent.keyDown(items[0]!, { key: 'ArrowDown' })
    // 越过子菜单标题边界（收起面板内项被排除），落到标题
    expect(document.activeElement).toBe(items[1])
    fireEvent.keyDown(items[1]!, { key: 'ArrowDown' })
    // 跳过禁用的导航二，落到导航三
    expect(document.activeElement).toBe(items[4])
    fireEvent.keyDown(items[4]!, { key: 'ArrowUp' })
    expect(document.activeElement).toBe(items[1])
  })

  it('Home / End 直达首末可见项', () => {
    const { container } = render(
      <LhMenu>
        <LhMenuItem index="a">导航一</LhMenuItem>
        <LhMenuItem index="b">导航二</LhMenuItem>
        <LhMenuItem index="c">导航三</LhMenuItem>
      </LhMenu>,
    )
    const items = container.querySelectorAll('[role="menuitem"]')
    fireEvent.keyDown(items[1]!, { key: 'End' })
    expect(document.activeElement).toBe(items[2])
    fireEvent.keyDown(items[2]!, { key: 'Home' })
    expect(document.activeElement).toBe(items[0])
  })

  it('子菜单标题键盘：→ 展开并保持标题焦点（对齐 plus），← 收起', () => {
    const { container } = render(
      <LhMenu>
        <LhSubMenu index="s1" title="子菜单一">
          <LhMenuItem index="s1-1">面板内项</LhMenuItem>
        </LhSubMenu>
      </LhMenu>,
    )
    const title = screen.getByText('子菜单一')
    fireEvent.keyDown(title, { key: 'ArrowRight' })
    expect(title).toHaveAttribute('aria-expanded', 'true')
    // 内联模式焦点不主动移出标题（plus 的 focusFirstPanelItem 首个可聚焦项即标题本身）
    expect(document.activeElement).toBe(title)
    // 面板项此刻可见，↓ 经根委托进入面板
    fireEvent.keyDown(title, { key: 'ArrowDown' })
    expect(document.activeElement).toBe(container.querySelector('.lh-menu-item'))
    fireEvent.keyDown(title, { key: 'ArrowLeft' })
    expect(title).toHaveAttribute('aria-expanded', 'false')
  })

  it('horizontal 模式子菜单悬停飞出面板（portal 到 body），面板 mouseleave 收起', async () => {
    const { container } = render(
      <LhMenu mode="horizontal">
        <LhSubMenu index="s1" title="作品管理">
          <LhMenuItem index="s1-1">作品列表</LhMenuItem>
        </LhSubMenu>
      </LhMenu>,
    )
    // 水平模式不渲染内联面板
    expect(container.querySelector('.lh-sub-menu__inline')).toBeNull()
    fireEvent.mouseEnter(screen.getByText('作品管理'))
    const panel = await screen.findByRole('menu', { name: '子菜单 作品管理' })
    expect(panel).toHaveClass('lh-sub-menu__popper')
    expect(panel.querySelectorAll('[role="menuitem"]')).toHaveLength(1)
    fireEvent.mouseLeave(panel)
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull())
  })

  it('collapse 模式：根输出修饰类，子菜单悬停飞出', async () => {
    const { container } = render(
      <LhMenu collapse>
        <LhSubMenu index="s1" title="子菜单一">
          <LhMenuItem index="s1-1">面板内项</LhMenuItem>
        </LhSubMenu>
      </LhMenu>,
    )
    expect(container.querySelector('.lh-menu')).toHaveClass('lh-menu--collapse')
    expect(container.querySelector('.lh-sub-menu__inline')).toBeNull()
    fireEvent.mouseEnter(screen.getByText('子菜单一'))
    // 根 ul 也是 role=menu，用 aria-label 区分飞出面板
    const panel = await screen.findByRole('menu', { name: '子菜单 子菜单一' })
    expect(panel).toHaveClass('lh-sub-menu__popper')
  })

  it('飞出面板展开时 Escape 收起', async () => {
    render(
      <LhMenu mode="horizontal">
        <LhSubMenu index="s1" title="子菜单一">
          <LhMenuItem index="s1-1">面板内项</LhMenuItem>
        </LhSubMenu>
      </LhMenu>,
    )
    fireEvent.mouseEnter(screen.getByText('子菜单一'))
    await screen.findByRole('menu')
    fireEvent.keyDown(screen.getByText('子菜单一'), { key: 'Escape' })
    await waitFor(() => expect(screen.queryByRole('menu')).toBeNull())
  })

  it('MenuItemGroup 渲染分组标题与组内容器', () => {
    const { container } = render(
      <LhMenu>
        <LhMenuItemGroup title="分组一">
          <LhMenuItem index="a">项 A</LhMenuItem>
        </LhMenuItemGroup>
      </LhMenu>,
    )
    expect(container.querySelector('.lh-menu-item-group')).not.toBeNull()
    expect(container.querySelector('.lh-menu-item-group')).toHaveAttribute('role', 'presentation')
    expect(container.querySelector('.lh-menu-item-group__title')).toHaveTextContent('分组一')
    expect(container.querySelector('.lh-menu-item-group__list')).toHaveAttribute('role', 'group')
    expect(container.querySelector('.lh-menu-item-group__list .lh-menu-item')).toHaveTextContent('项 A')
  })

  it('嵌套子菜单： indexPath 逐级累计', () => {
    const onSelect = vi.fn()
    render(
      <LhMenu defaultOpeneds={['s1', 's1-2']} onSelect={onSelect}>
        <LhSubMenu index="s1" title="一级">
          <LhSubMenu index="s1-2" title="二级">
            <LhMenuItem index="leaf">末级项</LhMenuItem>
          </LhSubMenu>
        </LhSubMenu>
      </LhMenu>,
    )
    fireEvent.click(screen.getByText('末级项'))
    expect(onSelect).toHaveBeenCalledWith('leaf', ['s1', 's1-2', 'leaf'])
  })
})
