import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, fireEvent, act } from '@testing-library/react'
import { LhBacktop } from '@/components/backtop'

describe('LhBacktop', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('默认阈值下初始不可见（页面在顶部）', () => {
    const { container } = render(<LhBacktop />)
    expect(container.querySelector('.lh-backtop')).toBeNull()
  })

  it('visibilityHeight=0 时挂载即可见，输出默认图标与语言包 aria-label', () => {
    const { container } = render(<LhBacktop visibilityHeight={0} />)
    const button = container.querySelector('button.lh-backtop')
    expect(button).not.toBeNull()
    expect(button?.className).toContain('lh-backtop--visible')
    expect(button?.getAttribute('aria-label')).toBe('返回顶部')
    // 默认内容：纯装饰的上箭头 SVG
    expect(button?.querySelector('svg')).not.toBeNull()
    expect(button?.querySelector('svg')?.getAttribute('aria-hidden')).toBe('true')
  })

  it('right / bottom 透传为定位样式', () => {
    const { container } = render(<LhBacktop visibilityHeight={0} right={24} bottom={32} />)
    const button = container.querySelector('button.lh-backtop') as HTMLElement
    expect(button.style.right).toBe('24px')
    expect(button.style.bottom).toBe('32px')
  })

  it('滚动达到阈值后出现，回落到阈值以下后隐藏（target 指向滚动容器）', () => {
    const { container } = render(
      <>
        <div id="scroll-area" />
        <LhBacktop target="#scroll-area" visibilityHeight={200} />
      </>,
    )
    expect(container.querySelector('button.lh-backtop')).toBeNull()

    const area = container.querySelector('#scroll-area') as HTMLElement
    // jsdom 无布局引擎：用实例属性 shadow 掉原型上的 scrollTop（只影响本元素节点）
    Object.defineProperty(area, 'scrollTop', { value: 300, configurable: true, writable: true })
    act(() => {
      area.dispatchEvent(new Event('scroll'))
    })
    expect(container.querySelector('button.lh-backtop')?.className).toContain(
      'lh-backtop--visible',
    )

    Object.defineProperty(area, 'scrollTop', { value: 100, configurable: true, writable: true })
    act(() => {
      area.dispatchEvent(new Event('scroll'))
    })
    expect(container.querySelector('button.lh-backtop')).toBeNull()
  })

  it('children 自定义按钮内容（替代默认图标，对应 plus 的 #default 插槽）', () => {
    const { container } = render(
      <LhBacktop visibilityHeight={0}>
        <span data-testid="custom-content">顶部</span>
      </LhBacktop>,
    )
    const button = container.querySelector('button.lh-backtop')
    expect(button?.textContent).toContain('顶部')
    expect(button?.querySelector('svg')).toBeNull()
    expect(button?.querySelector('[data-testid="custom-content"]')).not.toBeNull()
  })

  it('点击触发 onClick 并回顶（默认视口目标走 window.scrollTo）', () => {
    const onClick = vi.fn()
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
    const { container } = render(<LhBacktop visibilityHeight={0} onClick={onClick} />)
    const button = container.querySelector('button.lh-backtop') as HTMLElement
    // jsdom 无 matchMedia：core 守卫后视为未开启减弱动效；smooth 默认 true → smooth
    fireEvent.click(button)
    expect(onClick).toHaveBeenCalledTimes(1)
    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' })
  })

  it('smooth=false 时回顶降级为 auto', () => {
    const scrollTo = vi.spyOn(window, 'scrollTo').mockImplementation(() => {})
    const { container } = render(<LhBacktop visibilityHeight={0} smooth={false} />)
    fireEvent.click(container.querySelector('button.lh-backtop') as HTMLElement)
    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'auto' })
  })

  it('onScrollend 走 scroll + 防抖兜底（jsdom 无原生 scrollend）', () => {
    vi.useFakeTimers()
    try {
      const onScrollend = vi.fn()
      const { container } = render(
        <>
          <div id="scroll-area-2" />
          <LhBacktop target="#scroll-area-2" onScrollend={onScrollend} />
        </>,
      )
      const area = container.querySelector('#scroll-area-2') as HTMLElement
      Object.defineProperty(area, 'scrollTop', { value: 500, configurable: true, writable: true })
      act(() => {
        area.dispatchEvent(new Event('scroll'))
      })
      // 连续滚动只保留最后一次
      Object.defineProperty(area, 'scrollTop', { value: 520, configurable: true, writable: true })
      act(() => {
        area.dispatchEvent(new Event('scroll'))
      })
      expect(onScrollend).not.toHaveBeenCalled()
      act(() => {
        vi.advanceTimersByTime(150)
      })
      expect(onScrollend).toHaveBeenCalledTimes(1)
      expect(onScrollend).toHaveBeenCalledWith(520)
    } finally {
      vi.useRealTimers()
    }
  })

  it('目标支持原生 scrollend 时直接挂原生事件（不防抖）', () => {
    const onScrollend = vi.fn()
    // 特性探测（'scrollend' in target）发生在挂载 effect 内：
    // 先把带 scrollend 键的容器放进 document，再渲染组件
    const area = document.createElement('div')
    area.id = 'scroll-area-native'
    Object.defineProperty(area, 'scrollend', { value: null, configurable: true })
    Object.defineProperty(area, 'scrollTop', { value: 420, configurable: true, writable: true })
    document.body.appendChild(area)
    try {
      render(<LhBacktop target="#scroll-area-native" onScrollend={onScrollend} />)
      act(() => {
        area.dispatchEvent(new Event('scrollend'))
      })
      expect(onScrollend).toHaveBeenCalledTimes(1)
      expect(onScrollend).toHaveBeenCalledWith(420)
      // 原生分支不挂 scroll 防抖：scroll 事件不应触发回调
      act(() => {
        area.dispatchEvent(new Event('scroll'))
      })
      expect(onScrollend).toHaveBeenCalledTimes(1)
    } finally {
      area.remove()
    }
  })
})
