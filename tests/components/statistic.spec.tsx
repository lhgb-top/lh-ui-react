import { describe, it, expect } from 'vitest'
import { render } from '@testing-library/react'
import { LhStatistic } from '@/components/statistic'

describe('LhStatistic', () => {
  it('渲染标题与默认千位分组的整数', () => {
    const { container } = render(<LhStatistic title="活跃用户" value={98800} />)
    expect(container.querySelector('.lh-statistic')).not.toBeNull()
    expect(container.querySelector('.lh-statistic__title')).toHaveTextContent('活跃用户')
    expect(container.querySelector('.lh-statistic__value')).toHaveTextContent('98,800')
  })

  it('precision 固定小数位', () => {
    const { container } = render(<LhStatistic value={12600.5} precision={2} />)
    expect(container.querySelector('.lh-statistic__value')).toHaveTextContent('12,600.50')
  })

  it('prefix / suffix 渲染在内容区两侧', () => {
    const { container } = render(<LhStatistic value={87} prefix="¥" suffix="%" />)
    const content = container.querySelector('.lh-statistic__content')
    expect(content?.querySelector('.lh-statistic__prefix')).toHaveTextContent('¥')
    expect(content?.querySelector('.lh-statistic__suffix')).toHaveTextContent('%')
  })

  it('空字符串 separator 关闭千位分组', () => {
    const { container } = render(<LhStatistic value={98800} separator="" />)
    expect(container.querySelector('.lh-statistic__value')).toHaveTextContent('98800')
  })

  it('超大数字符串不丢精度且按自定义分隔符分组', () => {
    const { container } = render(<LhStatistic value="99999999999999999999" separator=" " />)
    expect(container.querySelector('.lh-statistic__value')).toHaveTextContent(
      '99 999 999 999 999 999 999',
    )
  })

  it('非有限数字原样显示', () => {
    const { container } = render(<LhStatistic value={Infinity} />)
    expect(container.querySelector('.lh-statistic__value')).toHaveTextContent('Infinity')
  })

  it('title / prefix / suffix 为空时不渲染对应元素', () => {
    const { container } = render(<LhStatistic value={5} />)
    expect(container.querySelector('.lh-statistic__title')).toBeNull()
    expect(container.querySelector('.lh-statistic__prefix')).toBeNull()
    expect(container.querySelector('.lh-statistic__suffix')).toBeNull()
    expect(container.querySelector('.lh-statistic__content')).not.toBeNull()
  })

  it('value 元素带 aria-live="polite"', () => {
    const { container } = render(<LhStatistic value={5} />)
    expect(container.querySelector('.lh-statistic__value')?.getAttribute('aria-live')).toBe(
      'polite',
    )
  })

  it('sx 转为根元素内联样式', () => {
    const { container } = render(<LhStatistic value={5} sx={{ mt: '8px' }} />)
    const style = (container.querySelector('.lh-statistic') as HTMLElement)?.style
    expect(style?.marginTop).toBe('8px')
  })
})
