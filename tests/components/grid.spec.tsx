import { describe, it, expect, vi, afterEach } from 'vitest'
import { render, act } from '@testing-library/react'
import { LhRow, LhCol } from '@/components/grid'

afterEach(() => {
  // 恢复 jsdom 默认（无 matchMedia、innerWidth 1024），避免断点 mock 泄漏到其他用例
  // @ts-expect-error 测试环境动态属性
  delete window.matchMedia
  Object.defineProperty(window, 'innerWidth', { writable: true, configurable: true, value: 1024 })
})

describe('LhRow', () => {
  it('渲染默认栅格行容器', () => {
    const { container } = render(<LhRow>内容</LhRow>)
    const row = container.querySelector<HTMLElement>('.lh-row')
    expect(row).not.toBeNull()
    expect(row?.className).toBe('lh-row')
  })

  it('justify / align 映射到独立修饰类', () => {
    const { container } = render(
      <LhRow justify="center" align="middle">
        内容
      </LhRow>,
    )
    const row = container.querySelector<HTMLElement>('.lh-row')
    expect(row?.className).toContain('lh-row--center')
    expect(row?.className).toContain('lh-row--middle')
  })

  it('align 的 center 兼容别名映射为 middle 类', () => {
    const { container } = render(<LhRow align="center">内容</LhRow>)
    expect(container.querySelector('.lh-row')?.className).toContain('lh-row--middle')
  })

  it('justify 与 align 的 center 不撞同一个类（end 走 justify-items）', () => {
    const { container } = render(<LhRow justify="end" align="bottom">内容</LhRow>)
    const row = container.querySelector<HTMLElement>('.lh-row')
    expect(row?.className).toContain('lh-row--end')
    expect(row?.className).toContain('lh-row--bottom')
  })

  it('wrap=false 输出 nowrap 类', () => {
    const { container } = render(
      <LhRow wrap={false}>
        内容
      </LhRow>,
    )
    expect(container.querySelector('.lh-row')?.className).toContain('lh-row--nowrap')
  })

  it('gutter 数字输出负横向外边距', () => {
    const { container } = render(<LhRow gutter={16}>内容</LhRow>)
    expect(container.querySelector<HTMLElement>('.lh-row')?.style.marginInline).toBe('-8px')
  })

  it('gutter 数组只取横向档', () => {
    const { container } = render(<LhRow gutter={[16, 8]}>内容</LhRow>)
    expect(container.querySelector<HTMLElement>('.lh-row')?.style.marginInline).toBe('-8px')
  })

  it('sx 透传为内联样式', () => {
    const { container } = render(<LhRow sx={{ p: 2 }}>内容</LhRow>)
    expect(container.querySelector<HTMLElement>('.lh-row')?.style.padding).toBe('16px')
  })
})

describe('LhCol', () => {
  it('span 输出修饰类与 auto-placement 定位', () => {
    const { container } = render(<LhCol span={12}>内容</LhCol>)
    const col = container.querySelector<HTMLElement>('.lh-col')
    expect(col?.className).toContain('lh-col--12')
    expect(col?.style.gridColumn).toBe('span 12')
  })

  it('offset 显式定位起点', () => {
    const { container } = render(<LhCol span={8} offset={4}>内容</LhCol>)
    const col = container.querySelector<HTMLElement>('.lh-col')
    expect(col?.className).toContain('lh-col--offset-4')
    expect(col?.style.gridColumn).toBe('5 / span 8')
  })

  it('push / pull 在 offset 基础上平移起点', () => {
    const { container } = render(<LhCol span={8} push={8}>内容</LhCol>)
    expect(container.querySelector<HTMLElement>('.lh-col')?.style.gridColumn).toBe('9 / span 8')

    // pull 2：起点左移 2 后钳制 ≥ 1
    const { container: c2 } = render(<LhCol span={8} pull={2}>内容</LhCol>)
    expect(c2.querySelector<HTMLElement>('.lh-col')?.style.gridColumn).toBe('1 / span 8')
  })

  it('span=0 是不占列的定位哨兵（延伸到栅格末列）', () => {
    const { container } = render(<LhCol span={0} offset={4}>内容</LhCol>)
    expect(container.querySelector<HTMLElement>('.lh-col')?.style.gridColumn).toBe('5 / 25')
  })

  it('越界 span 钳制到 24 列坐标系内', () => {
    // offset 21 + span 8：起点钳制到 17，避免隐式轨道撑破容器
    const { container } = render(<LhCol span={8} offset={21}>内容</LhCol>)
    expect(container.querySelector<HTMLElement>('.lh-col')?.style.gridColumn).toBe('17 / span 8')

    // span 越界钳到 24
    const { container: c2 } = render(<LhCol span={30}>内容</LhCol>)
    expect(c2.querySelector<HTMLElement>('.lh-col')?.style.gridColumn).toBe('span 24')
  })

  it('无响应式声明时回退到 span（jsdom 无 matchMedia 降级为 xs）', () => {
    const { container } = render(<LhCol span={8} md={12}>内容</LhCol>)
    // jsdom 无 matchMedia → 断点恒为 xs，md 档不命中 → 回退 span 8
    expect(container.querySelector<HTMLElement>('.lh-col')?.style.gridColumn).toBe('span 8')
  })

  it('xs 档命中（响应式对象生效）', () => {
    const { container } = render(<LhCol xs={24} sm={12}>内容</LhCol>)
    expect(container.querySelector<HTMLElement>('.lh-col')?.style.gridColumn).toBe('span 24')
  })

  it('响应式档位支持带 offset 的对象形式', () => {
    const { container } = render(<LhCol span={10} sizes={{ xs: { span: 12, offset: 4 } }}>内容</LhCol>)
    expect(container.querySelector<HTMLElement>('.lh-col')?.style.gridColumn).toBe('5 / span 12')
  })

  it('sx 与定位样式合并', () => {
    const { container } = render(<LhCol span={8} sx={{ p: 1 }}>内容</LhCol>)
    const col = container.querySelector<HTMLElement>('.lh-col')
    expect(col?.style.gridColumn).toBe('span 8')
    expect(col?.style.padding).toBe('8px')
  })
})

describe('LhCol 断点联动（mock matchMedia）', () => {
  it('视口跨档时尺寸随断点重算，卸载后监听全量移除', () => {
    const changeListeners: (() => void)[] = []
    const matchMedia = vi.fn((_query: string) => {
      return {
        addEventListener: (_type: string, cb: () => void) => {
          changeListeners.push(cb)
        },
        removeEventListener: (_type: string, cb: () => void) => {
          const index = changeListeners.indexOf(cb)
          if (index >= 0) changeListeners.splice(index, 1)
        },
      }
    })
    Object.defineProperty(window, 'matchMedia', {
      writable: true,
      configurable: true,
      value: matchMedia,
    })

    const { container, unmount } = render(<LhCol span={8} md={12}>内容</LhCol>)
    const col = container.querySelector<HTMLElement>('.lh-col')

    // jsdom 默认 innerWidth 1024 → md 档命中
    expect(col?.style.gridColumn).toBe('span 12')

    // 缩到 xs 档：重算断点后回退 span 8
    Object.defineProperty(window, 'innerWidth', { writable: true, configurable: true, value: 375 })
    act(() => {
      for (const listener of [...changeListeners]) listener()
    })
    expect(col?.style.gridColumn).toBe('span 8')

    // 卸载：最后一个消费者摘除全部 matchMedia 监听（cleanup 纪律）
    unmount()
    expect(changeListeners).toHaveLength(0)
  })
})
