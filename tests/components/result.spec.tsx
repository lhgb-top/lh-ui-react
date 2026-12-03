import { describe, it, expect } from 'vitest'
import { render, screen } from '@testing-library/react'
import { LhResult } from '../../src/components/result'

describe('LhResult', () => {
  it('渲染 role=status 容器与默认 info 状态类', () => {
    const { container } = render(<LhResult title="操作成功" subTitle="详情描述" />)
    const root = container.firstElementChild as HTMLElement
    expect(root).toHaveAttribute('role', 'status')
    expect(root).toHaveClass('lh-result')
    expect(root).toHaveClass('lh-result--info')
    expect(screen.getByText('操作成功')).toHaveClass('lh-result__title')
    expect(screen.getByText('详情描述')).toHaveClass('lh-result__subtitle')
  })

  it('status 落成对应修饰类与默认图标', () => {
    const { container } = render(<LhResult status="success" title="ok" />)
    const root = container.firstElementChild as HTMLElement
    expect(root).toHaveClass('lh-result--success')
    expect(root.querySelector('.lh-result__icon')).toBeTruthy()
  })

  it('非法 status 降级 info（运行时不因 default 收窄）', () => {
    const { container } = render(
      <LhResult status={'nope' as never} title="x" />,
    )
    const root = container.firstElementChild as HTMLElement
    expect(root).toHaveClass('lh-result--info')
    expect(root.className).not.toContain('lh-result--nope')
  })

  it('icon 空串语义为不要图标；传图标名覆盖默认', () => {
    const { container: none } = render(<LhResult icon="" title="x" />)
    expect((none.firstElementChild as HTMLElement).querySelector('.lh-result__icon')).toBeNull()

    const { container: custom } = render(<LhResult icon="star" title="x" />)
    expect((custom.firstElementChild as HTMLElement).querySelector('.lh-result__icon')).toBeTruthy()
  })

  it('extra 操作区仅在传入时渲染', () => {
    const { container: withExtra, getByText } = render(
      <LhResult title="x" extra={<button type="button">再来一次</button>} />,
    )
    expect((withExtra.firstElementChild as HTMLElement).querySelector('.lh-result__extra')).toBeTruthy()
    expect(getByText('再来一次').tagName).toBe('BUTTON')

    const { container: without } = render(<LhResult title="x" />)
    expect((without.firstElementChild as HTMLElement).querySelector('.lh-result__extra')).toBeNull()
  })
})
