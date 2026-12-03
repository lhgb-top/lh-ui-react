import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { render, act } from '@testing-library/react'
import {
  LhIndexBar,
  LhIndexBarGroup,
  LhIndexBarItem,
} from '@/components/index-bar'

/**
 * jsdom 无布局：为侧栏 / 内容区 / 锚点分别桩出 getBoundingClientRect，
 * 使触摸换算与 scroll-spy 度量在测试中可计算。
 *
 * 度量口径（measureGroups）：offset = anchorTop - contentTop + scrollTop
 * 锚点 A/B/C 的基准 top 为 10/210/510，内容区 top 10 → offset 0/200/500；
 * 锚点 top 随 scrollTop 上移（模拟真实布局，度量结果与 scrollTop 无关）。
 */
function mockRects(): void {
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (
    this: HTMLElement,
  ) {
    const base = { left: 0, right: 0, bottom: 0, width: 28, height: 0, x: 0, y: 0, toJSON() {} }
    if (this.classList.contains('lh-index-bar__sidebar')) {
      return { ...base, top: 100, height: 260 }
    }
    if (this.classList.contains('lh-index-bar__content')) {
      return { ...base, top: 10, height: 600, width: 300 }
    }
    if (this.hasAttribute('data-lh-index-anchor')) {
      const key = this.getAttribute('data-lh-index-anchor')
      const baseTop = key === 'A' ? 10 : key === 'B' ? 210 : key === 'C' ? 510 : 10
      const scrolled = this.closest('.lh-index-bar__content')?.scrollTop ?? 0
      return { ...base, top: baseTop - scrolled, height: 30, width: 300 }
    }
    return { ...base, top: 0 }
  })
}

function touch(el: Element, type: string, clientY: number): void {
  el.dispatchEvent(new TouchEvent(type, { touches: [{ clientY } as Touch], bubbles: true }))
}

function renderBar(props: Record<string, unknown> = {}) {
  const groups: Record<string, string[]> = {
    A: ['阿白', '阿黄'],
    B: ['柏舟', '薄荷'],
    C: ['春日', '椿'],
  }
  const onSelect = vi.fn()
  const { container } = render(
    <LhIndexBar indexList={['A', 'B', 'C']} onSelect={onSelect} {...props}>
      {(['A', 'B', 'C'] as const).map((key) => (
        <LhIndexBarGroup key={key} index={key}>
          {groups[key].map((name) => (
            <LhIndexBarItem key={name}>{name}</LhIndexBarItem>
          ))}
        </LhIndexBarGroup>
      ))}
    </LhIndexBar>,
  )
  return { container, onSelect }
}

describe('LhIndexBar', () => {
  beforeEach(() => {
    mockRects()
  })
  afterEach(() => {
    vi.restoreAllMocks()
    document.body.innerHTML = ''
  })

  it('默认渲染 A-Z 26 项侧栏', () => {
    const { container } = render(<LhIndexBar />)
    const indexes = container.querySelectorAll('.lh-index-bar__index')
    expect(indexes).toHaveLength(26)
    expect(indexes[0].textContent).toBe('A')
    expect(indexes[25].textContent).toBe('Z')
  })

  it('自定义 indexList 渲染对应项；空数组无侧栏', () => {
    const { container } = render(<LhIndexBar indexList={['一', '二', '三']} />)
    expect(container.querySelectorAll('.lh-index-bar__index')).toHaveLength(3)
    const empty = render(<LhIndexBar indexList={[]} />)
    expect(empty.container.querySelector('.lh-index-bar__sidebar')).toBeNull()
  })

  it('渲染分组锚点与条目（group / item 子件）', () => {
    const { container } = renderBar()
    const anchors = Array.from(container.querySelectorAll('[data-lh-index-anchor]'))
    expect(anchors.map((a) => a.textContent)).toEqual(['A', 'B', 'C'])
    expect(
      Array.from(container.querySelectorAll('.lh-index-bar__item')).map((i) => i.textContent),
    ).toEqual(['阿白', '阿黄', '柏舟', '薄荷', '春日', '椿'])
  })

  it('点击侧栏项触发 onSelect 并滚动到锚点', async () => {
    const { container, onSelect } = renderBar()
    const content = container.querySelector('.lh-index-bar__content') as HTMLDivElement
    const indexes = Array.from(container.querySelectorAll('.lh-index-bar__index'))
    await act(async () => {
      indexes[2].dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    expect(onSelect).toHaveBeenCalledWith('C')
    expect(content.scrollTop).toBe(500)
    expect(indexes[2].className).toContain('lh-index-bar__index--active')
  })

  it('scroll-spy：滚动位置激活对应分组锚点', async () => {
    const { container } = renderBar()
    const content = container.querySelector('.lh-index-bar__content') as HTMLDivElement
    await act(async () => {
      content.scrollTop = 250
      content.dispatchEvent(new Event('scroll', { bubbles: true }))
    })
    const anchors = Array.from(container.querySelectorAll('.lh-index-bar__anchor'))
    expect(anchors[1].className).toContain('lh-index-bar__anchor--active')
    const indexes = Array.from(container.querySelectorAll('.lh-index-bar__index'))
    expect(indexes[1].className).toContain('lh-index-bar__index--active')
  })

  it('触摸侧栏：start/move 实时换算并显示提示气泡，end 隐藏', async () => {
    const { container, onSelect } = renderBar({ indexList: ['A', 'B', 'C', 'D'] })
    const sidebar = container.querySelector('.lh-index-bar__sidebar') as HTMLDivElement
    await act(async () => {
      touch(sidebar, 'touchstart', 100)
    })
    // 气泡与侧栏/锚点同字：按 toast 节点定位
    expect(container.querySelector('.lh-index-bar__toast')?.textContent).toBe('A')
    expect(onSelect).toHaveBeenCalledWith('A')
    await act(async () => {
      touch(sidebar, 'touchmove', 200)
    })
    expect(container.querySelector('.lh-index-bar__toast')?.textContent).toBe('B')
    expect(onSelect).toHaveBeenCalledWith('B')
    await act(async () => {
      touch(sidebar, 'touchend', 200)
    })
    expect(container.querySelector('.lh-index-bar__toast')).toBeNull()
  })

  it('触摸越界不换算（hitIndexBar 返回 null 保留上一命中）', async () => {
    const { container, onSelect } = renderBar({ indexList: ['A', 'B', 'C', 'D'] })
    const sidebar = container.querySelector('.lh-index-bar__sidebar') as HTMLDivElement
    await act(async () => {
      touch(sidebar, 'touchstart', 50)
    })
    expect(container.querySelector('.lh-index-bar__toast')).toBeNull()
    expect(onSelect).not.toHaveBeenCalled()
  })

  it('highlightColor 自定义高亮色作用于激活索引项', async () => {
    const { container } = renderBar({ highlightColor: 'rgb(255, 0, 0)' })
    const indexes = Array.from(container.querySelectorAll('.lh-index-bar__index'))
    await act(async () => {
      indexes[1].dispatchEvent(new MouseEvent('click', { bubbles: true }))
    })
    expect((indexes[1] as HTMLElement).style.color).toBe('rgb(255, 0, 0)')
  })

  it('highlightColor 注入子件：激活分组锚点同色', async () => {
    const { container } = renderBar({ highlightColor: 'rgb(255, 0, 0)' })
    const content = container.querySelector('.lh-index-bar__content') as HTMLDivElement
    await act(async () => {
      content.scrollTop = 250
      content.dispatchEvent(new Event('scroll', { bubbles: true }))
    })
    const anchors = Array.from(container.querySelectorAll('.lh-index-bar__anchor'))
    expect((anchors[1] as HTMLElement).style.color).toBe('rgb(255, 0, 0)')
  })

  it('itemSlot 自定义索引项渲染', () => {
    const { container } = render(
      <LhIndexBar indexList={['A']} itemSlot={(index) => <b>项{index}</b>} />,
    )
    expect(container.querySelector('.lh-index-bar__index')?.innerHTML).toContain('<b>项A</b>')
  })

  it('sticky=true 根节点带吸顶修饰', () => {
    const sticky = render(<LhIndexBar />)
    expect(sticky.container.firstChild).toHaveClass('lh-index-bar--sticky')
    const flat = render(<LhIndexBar sticky={false} />)
    expect(flat.container.firstChild).not.toHaveClass('lh-index-bar--sticky')
  })

  it('IndexBarItem disabled 加禁用修饰类', () => {
    const { container } = render(<LhIndexBarItem disabled>条目</LhIndexBarItem>)
    expect(container.querySelector('.lh-index-bar__item')).toHaveClass(
      'lh-index-bar__item--disabled',
    )
    const plain = render(<LhIndexBarItem>条目</LhIndexBarItem>)
    expect(plain.container.querySelector('.lh-index-bar__item')).not.toHaveClass(
      'lh-index-bar__item--disabled',
    )
  })
})
