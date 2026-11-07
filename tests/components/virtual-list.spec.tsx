import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, act } from '@testing-library/react'
import { LhVirtualList } from '@/components/virtual-list'

/**
 * jsdom 无布局引擎：clientHeight 恒为 0 → 可视窗口高度为 0，切片只剩
 * overscan 缓冲（默认 2 → 定高窗口恰为 [0, 4)），正好用来断言「只渲染窗口切片」；
 * 需要视口语义的用例用 spy 覆写 Element.prototype 的 clientHeight getter。
 */

const DATA = Array.from({ length: 1000 }, (_, i) => `项目 ${i + 1}`)

/** 定高行内容：#下标 · 文本（断言 renderItem 作用域参数与窗口起点都靠它） */
function renderRow(item: string, index: number) {
  return <span className="cell">{`#${index}`} · {item}</span>
}

describe('LhVirtualList', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('定高模式只渲染窗口切片（视口为 0 时即纯 overscan 窗口），phantom 撑出全量高度', () => {
    const { container } = render(
      <LhVirtualList data={DATA} height={200} itemHeight={40} renderItem={renderRow} />,
    )
    const items = container.querySelectorAll('.lh-virtual-list__item')
    // 1000 项只渲染 [0, 4)：first=0 + visible=0 + 上下 overscan 各 2
    expect(items.length).toBe(4)
    expect(items.length).toBeLessThan(DATA.length)
    // 首个切片是数据头部
    expect(items[0].textContent).toBe('#0 · 项目 1')
    // phantom 撑出全量高度：1000 × 40
    const phantom = container.querySelector('.lh-virtual-list__phantom') as HTMLElement
    expect(phantom.style.height).toBe('40000px')
    // window 平移到切片起点
    const windowEl = container.querySelector('.lh-virtual-list__window') as HTMLElement
    expect(windowEl.style.transform).toBe('translateY(0px)')
    // 定高行高写入项元素
    expect((items[0] as HTMLElement).style.height).toBe('40px')
  })

  it('overscan 扩大窗口切片', () => {
    const { container } = render(
      <LhVirtualList data={DATA} height={200} itemHeight={40} overscan={8} renderItem={renderRow} />,
    )
    // 视口 0 + 上下各 8 → [0, 16)
    expect(container.querySelectorAll('.lh-virtual-list__item').length).toBe(16)
  })

  it('动态高度模式按 itemSize 预计算偏移，phantom 高度为各项累计', () => {
    const { container } = render(
      <LhVirtualList
        data={Array.from({ length: 500 }, (_, i) => i)}
        height={200}
        itemSize={(i) => (i % 2 === 0 ? 30 : 50)}
        renderItem={renderRow}
      />,
    )
    const items = container.querySelectorAll('.lh-virtual-list__item')
    // 只渲染窗口切片，远少于 500
    expect(items.length).toBeGreaterThan(0)
    expect(items.length).toBeLessThan(500)
    // 首项取 itemSize(0) 的实测值
    expect((items[0] as HTMLElement).style.height).toBe('30px')
    // 总高：250 × 30 + 250 × 50
    const phantom = container.querySelector('.lh-virtual-list__phantom') as HTMLElement
    expect(phantom.style.height).toBe('20000px')
  })

  it('renderItem 暴露 item 与 index（对应 plus 的 #default 作用域插槽）', () => {
    const renderItem = vi.fn((item: string, index: number) => (
      <span className="cell">{`#${index}`} · {item}</span>
    ))
    const { container } = render(
      <LhVirtualList data={['x', 'y']} height={200} itemHeight={40} renderItem={renderItem} />,
    )
    // 两项全落窗口内；作用域参数为全量下标与数据项
    expect(renderItem).toHaveBeenCalledWith('x', 0)
    expect(renderItem).toHaveBeenCalledWith('y', 1)
    const cells = container.querySelectorAll('.cell')
    expect(cells[0].textContent).toBe('#0 · x')
    expect(cells[1].textContent).toBe('#1 · y')
  })

  it('根类名与容器样式：lh-virtual-list + height 数字转 px + overflow auto', () => {
    const { container } = render(
      <LhVirtualList data={['x']} height={120} itemHeight={40} renderItem={renderRow} />,
    )
    const root = container.firstElementChild as HTMLElement
    expect(root.className).toBe('lh-virtual-list')
    expect(root.style.height).toBe('120px')
    expect(root.style.overflow).toBe('auto')
  })

  it('按视口高度扩展窗口切片（spy clientHeight 后挂载测量生效）', () => {
    vi.spyOn(Element.prototype, 'clientHeight', 'get').mockReturnValue(160)
    const { container } = render(
      <LhVirtualList data={DATA} height={200} itemHeight={40} renderItem={renderRow} />,
    )
    // visible = ceil(160 / 40) = 4，加默认 overscan 各 2 → [0, 8)
    expect(container.querySelectorAll('.lh-virtual-list__item').length).toBe(8)
  })

  it('scroll 事件驱动窗口前移：切片起点与 translateY 同步更新', () => {
    const { container } = render(
      <LhVirtualList data={DATA} height={200} itemHeight={40} renderItem={renderRow} />,
    )
    const root = container.querySelector('.lh-virtual-list') as HTMLElement
    // jsdom 无布局：用实例属性 shadow 掉原型上的 scrollTop（只影响本元素节点）
    Object.defineProperty(root, 'scrollTop', { value: 400, configurable: true, writable: true })
    act(() => {
      root.dispatchEvent(new Event('scroll'))
    })
    const items = container.querySelectorAll('.lh-virtual-list__item')
    // first = 400 / 40 = 10，回退 overscan 2 → 窗口 [8, 12)
    expect(items.length).toBe(4)
    expect(items[0].textContent).toBe('#8 · 项目 9')
    // window 平移到切片起点：8 × 40
    const windowEl = container.querySelector('.lh-virtual-list__window') as HTMLElement
    expect(windowEl.style.transform).toBe('translateY(320px)')
  })
})
