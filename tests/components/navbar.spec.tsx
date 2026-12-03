import { afterEach, describe, expect, it, vi } from 'vitest'
import { render, fireEvent, act } from '@testing-library/react'
import { LhNavbar } from '@/components/navbar'

describe('LhNavbar', () => {
  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('默认渲染：nav.lh-navbar + 标题 + 无 --fixed', () => {
    let container: HTMLElement | undefined
    act(() => {
      container = render(<LhNavbar title="标题" />).container
    })
    const root = container?.firstElementChild as HTMLElement
    expect(root).toHaveClass('lh-navbar')
    expect(root).not.toHaveClass('lh-navbar--fixed')
    expect(root).not.toHaveClass('lh-navbar--borderless')
    expect(root.querySelector('.lh-navbar__title')).toHaveTextContent('标题')
  })

  it('bordered 默认 true：有底部分隔线；bordered=false 加 --borderless', () => {
    let withBorder: HTMLElement | undefined
    act(() => {
      withBorder = render(<LhNavbar title="t" />).container
    })
    expect(withBorder?.firstElementChild).not.toHaveClass('lh-navbar--borderless')

    let borderless: HTMLElement | undefined
    act(() => {
      borderless = render(<LhNavbar title="t" bordered={false} />).container
    })
    expect(borderless?.firstElementChild).toHaveClass('lh-navbar--borderless')
  })

  it('fixed + placeholder：加 --fixed 并前置 __placeholder 占位', () => {
    let container: HTMLElement | undefined
    act(() => {
      container = render(<LhNavbar title="t" fixed />).container
    })
    const placeholder = container?.firstElementChild as HTMLElement
    expect(placeholder).toHaveClass('lh-navbar__placeholder')
    const nav = placeholder.nextElementSibling as HTMLElement
    expect(nav).toHaveClass('lh-navbar', 'lh-navbar--fixed')
  })

  it('fixed 但 placeholder=false：无占位节点', () => {
    let container: HTMLElement | undefined
    act(() => {
      container = render(<LhNavbar title="t" fixed placeholder={false} />).container
    })
    expect(container?.firstElementChild).toHaveClass('lh-navbar--fixed')
    expect(container?.querySelector('.lh-navbar__placeholder')).toBeNull()
  })

  it('非 fixed：placeholder 默认同 fixed，不渲染占位', () => {
    let container: HTMLElement | undefined
    act(() => {
      container = render(<LhNavbar title="t" />).container
    })
    expect(container?.querySelector('.lh-navbar__placeholder')).toBeNull()
  })

  it('左侧：leftText + leftIcon 且有 onLeftClick 时渲染 button.lh-navbar__btn，点击触发', () => {
    const onLeftClick = vi.fn()
    let container: HTMLElement | undefined
    act(() => {
      container = render(
        <LhNavbar title="t" leftText="返回" leftIcon="arrow-left" onLeftClick={onLeftClick} />,
      ).container
    })
    const btn = container?.querySelector('.lh-navbar__btn') as HTMLButtonElement
    expect(btn).not.toBeNull()
    expect(btn).toHaveClass('lh-navbar__left')
    expect(btn.querySelector('.lh-navbar__text')).toHaveTextContent('返回')
    expect(btn.querySelector('.lh-icon--arrow-left')).not.toBeNull()
    act(() => {
      fireEvent.click(btn)
    })
    expect(onLeftClick).toHaveBeenCalledOnce()
  })

  it('左侧无 onLeftClick：渲染纯内容容器而非按钮', () => {
    let container: HTMLElement | undefined
    act(() => {
      container = render(<LhNavbar title="t" leftText="返回" />).container
    })
    expect(container?.querySelector('.lh-navbar__btn')).toBeNull()
    expect(container?.querySelector('.lh-navbar__left')).not.toBeNull()
    expect(container?.querySelector('.lh-navbar__left')).toHaveTextContent('返回')
  })

  it('右侧：rightIcon + onRightClick 点击触发', () => {
    const onRightClick = vi.fn()
    let container: HTMLElement | undefined
    act(() => {
      container = render(<LhNavbar title="t" rightIcon="search" onRightClick={onRightClick} />).container
    })
    const btn = container?.querySelector('.lh-navbar__right') as HTMLButtonElement
    expect(btn.tagName).toBe('BUTTON')
    expect(btn.querySelector('.lh-icon--search')).not.toBeNull()
    act(() => {
      fireEvent.click(btn)
    })
    expect(onRightClick).toHaveBeenCalledOnce()
  })

  it('无左右内容时不渲染 __left / __right', () => {
    let container: HTMLElement | undefined
    act(() => {
      container = render(<LhNavbar title="t" />).container
    })
    expect(container?.querySelector('.lh-navbar__left')).toBeNull()
    expect(container?.querySelector('.lh-navbar__right')).toBeNull()
  })

  it('具名 render 覆盖默认左右内容', () => {
    let container: HTMLElement | undefined
    act(() => {
      container = render(
        <LhNavbar
          title="t"
          leftText="默认左"
          renderLeft={() => <span className="custom-left">自定义左</span>}
          renderRight={() => <span className="custom-right">自定义右</span>}
        />,
      ).container
    })
    expect(container?.querySelector('.custom-left')).toHaveTextContent('自定义左')
    expect(container?.querySelector('.custom-right')).toHaveTextContent('自定义右')
    expect(container?.querySelector('.lh-navbar__text')).toBeNull()
  })

  it('children 覆盖 title（对齐 default slot）', () => {
    let container: HTMLElement | undefined
    act(() => {
      container = render(
        <LhNavbar title="默认标题">
          <span className="custom-title">自定义标题</span>
        </LhNavbar>,
      ).container
    })
    expect(container?.querySelector('.lh-navbar__title')).toHaveTextContent('自定义标题')
  })

  it('无障碍：nav 语义标签 + aria-label 兜底与 label 覆盖', () => {
    let container: HTMLElement | undefined
    act(() => {
      container = render(<LhNavbar title="t" />).container
    })
    const root = container?.firstElementChild as HTMLElement
    expect(root.tagName).toBe('NAV')
    expect(root.getAttribute('aria-label')).toBe('lh-navbar')

    let labeled: HTMLElement | undefined
    act(() => {
      labeled = render(<LhNavbar title="t" label="首页导航" />).container
    })
    expect(labeled?.firstElementChild?.getAttribute('aria-label')).toBe('首页导航')
  })

  it('sx 透传为根内联样式', () => {
    let container: HTMLElement | undefined
    act(() => {
      container = render(<LhNavbar title="t" sx={{ mt: '8px' }} />).container
    })
    const root = container?.firstElementChild as HTMLElement
    expect(root.style.marginTop).toBe('8px')
  })
})
