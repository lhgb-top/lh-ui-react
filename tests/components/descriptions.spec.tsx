import { describe, it, expect } from 'vitest'
import { createRef } from 'react'
import { render } from '@testing-library/react'
import { LhDescriptions, LhDescriptionsItem } from '@/components/descriptions'

describe('LhDescriptions', () => {
  function ThreePlusTwo() {
    return (
      <LhDescriptions>
        <LhDescriptionsItem label="作品名">春江万象图</LhDescriptionsItem>
        <LhDescriptionsItem label="作者">墨白</LhDescriptionsItem>
        <LhDescriptionsItem label="画风">写意</LhDescriptionsItem>
        <LhDescriptionsItem label="年代">丙午年</LhDescriptionsItem>
        <LhDescriptionsItem label="装裱">绢本</LhDescriptionsItem>
      </LhDescriptions>
    )
  }

  it('渲染根类名与语义化 dl/dt/dd 结构', () => {
    const { container } = render(<ThreePlusTwo />)
    expect(container.querySelector('.lh-descriptions')).not.toBeNull()
    // 默认 3 列，5 条目 → 两行
    expect(container.querySelectorAll('.lh-descriptions__row')).toHaveLength(2)
    expect(container.querySelectorAll('dl.lh-descriptions__row')).toHaveLength(2)
    expect(container.querySelectorAll('.lh-descriptions__label')).toHaveLength(5)
    expect(container.querySelectorAll('dt.lh-descriptions__label')).toHaveLength(5)
    expect(container.querySelectorAll('.lh-descriptions__content')).toHaveLength(5)
    expect(container.querySelectorAll('dd.lh-descriptions__content')).toHaveLength(5)
    // 无 title 时不渲染头部
    expect(container.querySelector('.lh-descriptions__header')).toBeNull()
  })

  it('title 渲染于 header 内', () => {
    const { container } = render(
      <LhDescriptions title="作品档案">
        <LhDescriptionsItem label="作者">墨白</LhDescriptionsItem>
      </LhDescriptions>,
    )
    expect(container.querySelector('.lh-descriptions__header')).toHaveTextContent('作品档案')
  })

  it('border 追加 --border 修饰类', () => {
    const { container } = render(
      <LhDescriptions border>
        <LhDescriptionsItem label="作者">墨白</LhDescriptionsItem>
      </LhDescriptions>,
    )
    expect(container.querySelector('.lh-descriptions')?.className).toContain(
      'lh-descriptions--border',
    )
  })

  it('column 控制每行列数，末行以 filler 占位补满', () => {
    const { container } = render(
      <LhDescriptions column={2}>
        <LhDescriptionsItem label="A">1</LhDescriptionsItem>
        <LhDescriptionsItem label="B">2</LhDescriptionsItem>
        <LhDescriptionsItem label="C">3</LhDescriptionsItem>
      </LhDescriptions>,
    )
    const rows = container.querySelectorAll('.lh-descriptions__row')
    expect(rows).toHaveLength(2)
    // 第一行满行：2 组 dt/dd，无 filler
    expect(rows[0].querySelectorAll('.lh-descriptions__label')).toHaveLength(2)
    expect(rows[0].querySelector('.lh-descriptions__filler')).toBeNull()
    // 第二行 1 条目：补 1 列 filler，且移出读屏树
    expect(rows[1].querySelectorAll('.lh-descriptions__label')).toHaveLength(1)
    const filler = rows[1].querySelector('.lh-descriptions__filler')
    expect(filler).not.toBeNull()
    expect(filler?.getAttribute('aria-hidden')).toBe('true')
  })

  it('span 跨列；超过整行列数时钳制到 column', () => {
    const { container } = render(
      <LhDescriptions>
        <LhDescriptionsItem label="说明" span={99}>
          跨满整行
        </LhDescriptionsItem>
      </LhDescriptions>,
    )
    const rows = container.querySelectorAll('.lh-descriptions__row')
    // span 99 钳制为 3 → 单行占满，无 filler
    expect(rows).toHaveLength(1)
    expect(rows[0].querySelectorAll('.lh-descriptions__label')).toHaveLength(1)
    expect(rows[0].querySelector('.lh-descriptions__filler')).toBeNull()
  })

  it('span 超过本行剩余列宽时钳制到剩余宽度', () => {
    const { container } = render(
      <LhDescriptions>
        <LhDescriptionsItem label="A" span={2}>
          占两列
        </LhDescriptionsItem>
        <LhDescriptionsItem label="B" span={2}>
          剩余 1 列，钳制为 1
        </LhDescriptionsItem>
      </LhDescriptions>,
    )
    const rows = container.querySelectorAll('.lh-descriptions__row')
    // 2 + 1（钳制）满一行；第二条并入首行，不换行
    expect(rows).toHaveLength(1)
    expect(rows[0].querySelectorAll('.lh-descriptions__label')).toHaveLength(2)
    expect(rows[0].querySelector('.lh-descriptions__filler')).toBeNull()
  })

  it('非法 span（0 / 负数）按 1 处理', () => {
    const { container } = render(
      <LhDescriptions>
        <LhDescriptionsItem label="A" span={0}>
          一
        </LhDescriptionsItem>
        <LhDescriptionsItem label="B" span={-2}>
          二
        </LhDescriptionsItem>
      </LhDescriptions>,
    )
    const rows = container.querySelectorAll('.lh-descriptions__row')
    expect(rows).toHaveLength(1)
    expect(rows[0].querySelectorAll('.lh-descriptions__label')).toHaveLength(2)
    expect(rows[0].querySelector('.lh-descriptions__filler')).not.toBeNull()
  })

  it('label 渲染于 dt，内容渲染于 dd 且支持 ReactNode', () => {
    const { container } = render(
      <LhDescriptions>
        <LhDescriptionsItem label="画风">
          <em>写意</em>
        </LhDescriptionsItem>
      </LhDescriptions>,
    )
    expect(container.querySelector('.lh-descriptions__label')).toHaveTextContent('画风')
    const content = container.querySelector('.lh-descriptions__content')!
    expect(content.querySelector('em')).toHaveTextContent('写意')
  })

  it('children 可由 Fragment 与条件渲染包裹，非条目子元素被忽略', () => {
    // 用变量承载 false 分支，避免字面量常量触发 no-constant-binary-expression
    const hidden = false
    const { container } = render(
      <LhDescriptions>
        <>
          <LhDescriptionsItem label="A">1</LhDescriptionsItem>
          {hidden && <LhDescriptionsItem label="隐藏">x</LhDescriptionsItem>}
        </>
        <LhDescriptionsItem label="B">2</LhDescriptionsItem>
        <span>脚注文本</span>
        {'纯文本子级'}
      </LhDescriptions>,
    )
    expect(container.querySelectorAll('.lh-descriptions__label')).toHaveLength(2)
    // 非条目子元素被忽略，不渲染进描述列表
    expect(container.querySelector('.lh-descriptions__body')?.textContent).not.toContain('脚注文本')
    expect(container.querySelector('.lh-descriptions__body')?.textContent).not.toContain('纯文本子级')
  })

  it('sx 落根元素行内样式', () => {
    const { container } = render(
      <LhDescriptions sx={{ m: '8px' }}>
        <LhDescriptionsItem label="A">1</LhDescriptionsItem>
      </LhDescriptions>,
    )
    expect(container.querySelector('.lh-descriptions')).toHaveStyle({ margin: '8px' })
  })

  it('ref 转发到根元素', () => {
    const ref = createRef<HTMLDivElement>()
    const { container } = render(
      <LhDescriptions ref={ref}>
        <LhDescriptionsItem label="A">1</LhDescriptionsItem>
      </LhDescriptions>,
    )
    expect(ref.current).toBe(container.querySelector('.lh-descriptions'))
  })
})

describe('LhDescriptionsItem 描述符', () => {
  it('脱离 LhDescriptions 单用不渲染任何 DOM', () => {
    const { container } = render(<LhDescriptionsItem label="作者">墨白</LhDescriptionsItem>)
    expect(container.innerHTML).toBe('')
  })
})
