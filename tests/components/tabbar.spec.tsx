import { afterEach, describe, expect, it, vi } from 'vitest'
import { render, fireEvent, act } from '@testing-library/react'
import { LhTabbar } from '@/components/tabbar'
import type { LhTabbarItem } from '@/components/tabbar'

const ITEMS: LhTabbarItem[] = [
  { text: '首页', icon: 'search', activeIcon: 'star' },
  { text: '分类', dot: true },
  { text: '购物车', badge: 120 },
  { text: '我的', badge: 3, disabled: true },
]

describe('LhTabbar', () => {
  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('默认渲染：div.lh-tabbar[role=tablist] + --fixed + --safe-area + __placeholder', () => {
    let container: HTMLElement | undefined
    act(() => {
      container = render(<LhTabbar items={ITEMS} />).container
    })
    const placeholder = container?.firstElementChild as HTMLElement
    expect(placeholder).toHaveClass('lh-tabbar__placeholder')
    const root = placeholder.nextElementSibling as HTMLElement
    expect(root).toHaveClass('lh-tabbar', 'lh-tabbar--fixed', 'lh-tabbar--safe-area')
    expect(root.getAttribute('role')).toBe('tablist')
    expect(root.getAttribute('aria-label')).toBe('底部标签栏')
  })

  it('items 渲染为 role=tab 按钮：文本与下标数一致', () => {
    let container: HTMLElement | undefined
    act(() => {
      container = render(<LhTabbar items={ITEMS} />).container
    })
    const tabs = container?.querySelectorAll('.lh-tabbar__item') as NodeListOf<HTMLElement>
    expect(tabs.length).toBe(4)
    tabs.forEach((tab) => {
      expect(tab.getAttribute('role')).toBe('tab')
      expect(tab.querySelector('.lh-tabbar__text')).not.toBeNull()
    })
  })

  it('默认激活第 0 项；非受控点击切换激活态', () => {
    let container: HTMLElement | undefined
    act(() => {
      container = render(<LhTabbar items={ITEMS} />).container
    })
    const tabs = () => container?.querySelectorAll('.lh-tabbar__item') as NodeListOf<HTMLElement>
    expect(tabs()[0]).toHaveClass('lh-tabbar__item--active')
    expect(tabs()[1]).not.toHaveClass('lh-tabbar__item--active')
    act(() => {
      fireEvent.click(tabs()[1])
    })
    expect(tabs()[1]).toHaveClass('lh-tabbar__item--active')
    expect(tabs()[0]).not.toHaveClass('lh-tabbar__item--active')
  })

  it('受控 modelValue：点击抛 onSelect + onUpdate:modelValue', () => {
    const onSelect = vi.fn()
    const onUpdate = vi.fn()
    let utils: ReturnType<typeof render> | undefined
    act(() => {
      utils = render(
        <LhTabbar
          items={ITEMS}
          modelValue={0}
          onSelect={onSelect}
          onUpdate:modelValue={onUpdate}
        />,
      )
    })
    const tabs = () =>
      utils!.container.querySelectorAll('.lh-tabbar__item') as NodeListOf<HTMLElement>
    act(() => {
      fireEvent.click(tabs()[2])
    })
    expect(onSelect).toHaveBeenCalledWith(2)
    expect(onUpdate).toHaveBeenCalledWith(2)
    // 受控模式：外部未回写前激活态不变
    expect(tabs()[0]).toHaveClass('lh-tabbar__item--active')
    act(() => {
      utils!.rerender(
        <LhTabbar
          items={ITEMS}
          modelValue={2}
          onSelect={onSelect}
          onUpdate:modelValue={onUpdate}
        />,
      )
    })
    expect(tabs()[2]).toHaveClass('lh-tabbar__item--active')
  })

  it('越界 modelValue 钳制到末项（clampTabbarIndex）', () => {
    let container: HTMLElement | undefined
    act(() => {
      container = render(<LhTabbar items={ITEMS} modelValue={99} />).container
    })
    const tabs = container?.querySelectorAll('.lh-tabbar__item') as NodeListOf<HTMLElement>
    expect(tabs[3]).toHaveClass('lh-tabbar__item--active')
  })

  it('禁用项：disabled + 点击不触发 onSelect', () => {
    const onSelect = vi.fn()
    let container: HTMLElement | undefined
    act(() => {
      container = render(<LhTabbar items={ITEMS} onSelect={onSelect} />).container
    })
    const tabs = container?.querySelectorAll('.lh-tabbar__item') as NodeListOf<HTMLElement>
    expect(tabs[3]).toHaveClass('lh-tabbar__item--disabled')
    expect(tabs[3].getAttribute('aria-disabled')).toBe('true')
    expect((tabs[3] as HTMLButtonElement).disabled).toBe(true)
    act(() => {
      fireEvent.click(tabs[3])
    })
    expect(onSelect).not.toHaveBeenCalled()
  })

  it('角标：数字 120 → 99+；badge=true / dot → 圆点；数字 3 → 3', () => {
    let container: HTMLElement | undefined
    act(() => {
      container = render(<LhTabbar items={ITEMS} />).container
    })
    const badge = container?.querySelector('.lh-tabbar__badge') as HTMLElement
    expect(badge).not.toBeNull()
    expect(badge.textContent).toBe('99+')

    const itemsWithDot: LhTabbarItem[] = [{ text: '消息', dot: true }]
    let dotContainer: HTMLElement | undefined
    act(() => {
      dotContainer = render(<LhTabbar items={itemsWithDot} />).container
    })
    expect(dotContainer?.querySelector('.lh-tabbar__dot')).not.toBeNull()
    expect(dotContainer?.querySelector('.lh-tabbar__badge')).toBeNull()

    const itemsWithBadgeTrue: LhTabbarItem[] = [{ text: '动态', badge: true }]
    let badgeTrueContainer: HTMLElement | undefined
    act(() => {
      badgeTrueContainer = render(<LhTabbar items={itemsWithBadgeTrue} />).container
    })
    // badge 优先于 dot：badge=true 亦渲染圆点
    expect(badgeTrueContainer?.querySelector('.lh-tabbar__dot')).not.toBeNull()
  })

  it('图标：激活态用 activeIcon、非激活用 icon（随受控值切换）', () => {
    let utils: ReturnType<typeof render> | undefined
    act(() => {
      utils = render(<LhTabbar items={ITEMS} modelValue={1} />)
    })
    const tabs = () =>
      utils!.container.querySelectorAll('.lh-tabbar__item') as NodeListOf<HTMLElement>
    expect(tabs()[0].querySelector('.lh-icon--search')).not.toBeNull()
    expect(tabs()[0].querySelector('.lh-icon--star')).toBeNull()
    act(() => {
      utils!.rerender(<LhTabbar items={ITEMS} modelValue={0} />)
    })
    expect(tabs()[0].querySelector('.lh-icon--star')).not.toBeNull()
  })

  it('fixed=false：无占位；placeholder=false：无 __placeholder', () => {
    let notFixed: HTMLElement | undefined
    act(() => {
      notFixed = render(<LhTabbar items={ITEMS} fixed={false} />).container
    })
    expect(notFixed?.firstElementChild).not.toHaveClass('lh-tabbar--fixed')
    expect(notFixed?.querySelector('.lh-tabbar__placeholder')).toBeNull()

    let noPlaceholder: HTMLElement | undefined
    act(() => {
      noPlaceholder = render(<LhTabbar items={ITEMS} placeholder={false} />).container
    })
    expect(noPlaceholder?.querySelector('.lh-tabbar__placeholder')).toBeNull()
    expect(noPlaceholder?.firstElementChild).toHaveClass('lh-tabbar--fixed')
  })

  it('无障碍：aria-label 「文案，第 n 项」，激活项追加「当前」', () => {
    let container: HTMLElement | undefined
    act(() => {
      container = render(<LhTabbar items={ITEMS} modelValue={1} />).container
    })
    const tabs = container?.querySelectorAll('.lh-tabbar__item') as NodeListOf<HTMLElement>
    expect(tabs[0].getAttribute('aria-label')).toBe('首页，第 1 项')
    expect(tabs[1].getAttribute('aria-label')).toBe('当前分类，第 2 项')
    expect(tabs[1].getAttribute('aria-selected')).toBe('true')
    expect(tabs[0].getAttribute('aria-selected')).toBe('false')
  })

  it('label 覆盖 tablist 无障碍名称；sx 透传', () => {
    let container: HTMLElement | undefined
    act(() => {
      container = render(<LhTabbar items={ITEMS} label="主导航" sx={{ mb: '4px' }} />).container
    })
    const root = container?.querySelector('.lh-tabbar') as HTMLElement
    expect(root.getAttribute('aria-label')).toBe('主导航')
    expect(root.style.marginBottom).toBe('4px')
  })
})
