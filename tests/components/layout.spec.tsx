import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/react'
import {
  LhLayout,
  LhLayoutHeader,
  LhLayoutAside,
  LhLayoutMain,
  LhLayoutFooter,
} from '@/components/layout'

describe('LhLayout', () => {
  it('渲染默认水平布局容器（section 语义标签）', () => {
    const { container } = render(
      <LhLayout>
        <LhLayoutMain>内容</LhLayoutMain>
      </LhLayout>,
    )
    const layout = container.querySelector<HTMLElement>('section.lh-layout')
    expect(layout).not.toBeNull()
    expect(layout?.className).toContain('lh-layout--horizontal')
    expect(layout?.className).not.toContain('lh-layout--vertical')
  })

  it('direction=vertical 输出垂直类名', () => {
    const { container } = render(
      <LhLayout direction="vertical">
        <LhLayoutMain>内容</LhLayoutMain>
      </LhLayout>,
    )
    expect(container.querySelector('.lh-layout')?.className).toContain('lh-layout--vertical')
  })

  it('语义标签：header / main / footer 各就各位', () => {
    const { container } = render(
      <LhLayout direction="vertical">
        <LhLayoutHeader>页头</LhLayoutHeader>
        <LhLayoutMain>内容</LhLayoutMain>
        <LhLayoutFooter>页脚</LhLayoutFooter>
      </LhLayout>,
    )
    expect(container.querySelector('header.lh-layout-header')).not.toBeNull()
    expect(container.querySelector('main.lh-layout-main')).not.toBeNull()
    expect(container.querySelector('footer.lh-layout-footer')).not.toBeNull()
  })

  it('sx 快速布局属性透传为内联样式', () => {
    const { container } = render(
      <LhLayout direction="vertical" sx={{ h: 220 }}>
        内容
      </LhLayout>,
    )
    expect((container.querySelector('.lh-layout') as HTMLElement).style.height).toBe('220px')
  })

  it('Header / Main / Footer 的 sx 各自透传', () => {
    const { container } = render(
      <LhLayout direction="vertical">
        <LhLayoutHeader sx={{ h: 56 }}>页头</LhLayoutHeader>
        <LhLayoutMain sx={{ p: 2 }}>内容</LhLayoutMain>
        <LhLayoutFooter sx={{ h: 48 }}>页脚</LhLayoutFooter>
      </LhLayout>,
    )
    expect((container.querySelector('.lh-layout-header') as HTMLElement).style.height).toBe('56px')
    expect((container.querySelector('.lh-layout-main') as HTMLElement).style.padding).toBe('16px')
    expect((container.querySelector('.lh-layout-footer') as HTMLElement).style.height).toBe('48px')
  })
})

describe('LhLayoutAside', () => {
  it('渲染 aside 语义标签，父级自动切换为 vertical', () => {
    const { container } = render(
      <LhLayout>
        <LhLayoutAside>侧栏</LhLayoutAside>
        <LhLayoutMain>内容</LhLayoutMain>
      </LhLayout>,
    )
    expect(container.querySelector('aside.lh-layout-aside')).not.toBeNull()
    expect(container.querySelector('.lh-layout')?.className).toContain('lh-layout--vertical')
  })

  it('Aside 卸载后父级回到 horizontal', () => {
    const { container, rerender } = render(
      <LhLayout>
        <LhLayoutAside>侧栏</LhLayoutAside>
        <LhLayoutMain>内容</LhLayoutMain>
      </LhLayout>,
    )
    rerender(
      <LhLayout>
        <LhLayoutMain>内容</LhLayoutMain>
      </LhLayout>,
    )
    expect(container.querySelector('.lh-layout')?.className).toContain('lh-layout--horizontal')
  })

  it('嵌套 Layout：仅最近的父级响应 Aside 登记', () => {
    const { container } = render(
      <LhLayout direction="vertical">
        <LhLayoutHeader>页头</LhLayoutHeader>
        <LhLayout>
          <LhLayoutAside>侧栏</LhLayoutAside>
          <LhLayoutMain>内容</LhLayoutMain>
        </LhLayout>
      </LhLayout>,
    )
    const layouts = container.querySelectorAll('.lh-layout')
    expect(layouts.length).toBe(2)
    // 外层本就显式 vertical；内层因 Aside 登记自动 vertical
    expect(layouts[0].className).toContain('lh-layout--vertical')
    expect(layouts[1].className).toContain('lh-layout--vertical')
  })

  it('width 数字转 px、字符串原样透传', () => {
    const { container, rerender } = render(<LhLayoutAside width={140}>侧栏</LhLayoutAside>)
    const aside = () => container.querySelector<HTMLElement>('aside.lh-layout-aside')
    expect(aside()?.style.width).toBe('140px')
    rerender(<LhLayoutAside width="240px">侧栏</LhLayoutAside>)
    expect(aside()?.style.width).toBe('240px')
  })

  it('ariaLabel 落到 aside 的 aria-label（landmark 命名）', () => {
    const { container } = render(<LhLayoutAside ariaLabel="侧边导航">侧栏</LhLayoutAside>)
    expect(container.querySelector('aside.lh-layout-aside')?.getAttribute('aria-label')).toBe(
      '侧边导航',
    )
  })

  it('sx 与 width 合并时 sx 键不覆盖 width', () => {
    const { container } = render(
      <LhLayoutAside width={140} sx={{ w: 300 }}>
        侧栏
      </LhLayoutAside>,
    )
    // 与 plus 一致：sx 先展开，width 后写入覆盖
    expect((container.querySelector('aside.lh-layout-aside') as HTMLElement).style.width).toBe(
      '140px',
    )
  })
})
