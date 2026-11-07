import { describe, it, expect, vi } from 'vitest'
import { render, fireEvent } from '@testing-library/react'
import { LhAvatar } from '@/components/avatar'

describe('LhAvatar', () => {
  it('渲染图片头像，默认 circle 形状与 medium 尺寸', () => {
    const { container } = render(<LhAvatar src="/avatars/ink.png" alt="水墨" />)
    const root = container.querySelector('.lh-avatar')
    expect(root).not.toBeNull()
    expect(root?.className).toContain('lh-avatar--circle')
    expect(root?.className).toContain('lh-avatar--medium')
    const img = container.querySelector('.lh-avatar__img')
    expect(img).not.toBeNull()
    expect(img?.getAttribute('src')).toBe('/avatars/ink.png')
    expect(img?.getAttribute('alt')).toBe('水墨')
  })

  it('shape / size 修饰类挂根元素', () => {
    const { container } = render(<LhAvatar text="水墨" shape="square" size="large" />)
    const root = container.querySelector('.lh-avatar')
    expect(root?.className).toContain('lh-avatar--square')
    expect(root?.className).toContain('lh-avatar--large')
  })

  it('非图片 src 回退到文字首字', () => {
    const { container } = render(<LhAvatar src="not-an-avatar" text="水墨" />)
    expect(container.querySelector('.lh-avatar__img')).toBeNull()
    expect(container.querySelector('.lh-avatar__text')).toHaveTextContent('水')
  })

  it('emoji 文字按码点取首字', () => {
    const { container } = render(<LhAvatar text="🎨丹青" />)
    expect(container.querySelector('.lh-avatar__text')).toHaveTextContent('🎨')
  })

  it('图片加载失败后回退到文字并触发 onError', () => {
    const onError = vi.fn()
    const { container } = render(<LhAvatar src="/missing.png" text="水墨" onError={onError} />)
    expect(container.querySelector('.lh-avatar__img')).not.toBeNull()
    fireEvent.error(container.querySelector('.lh-avatar__img') as HTMLImageElement)
    expect(onError).toHaveBeenCalledTimes(1)
    expect(container.querySelector('.lh-avatar__img')).toBeNull()
    expect(container.querySelector('.lh-avatar__text')).toHaveTextContent('水')
  })

  it('src 变化后失败标记重置，重新走图片分支', () => {
    const { container, rerender } = render(<LhAvatar src="/missing.png" text="水墨" />)
    fireEvent.error(container.querySelector('.lh-avatar__img') as HTMLImageElement)
    expect(container.querySelector('.lh-avatar__img')).toBeNull()
    rerender(<LhAvatar src="/avatars/ink.png" text="水墨" />)
    expect(container.querySelector('.lh-avatar__img')).not.toBeNull()
    expect(container.querySelector('.lh-avatar__text')).toBeNull()
  })

  it('icon 为字符串时渲染内置 LhIcon', () => {
    const { container } = render(<LhAvatar icon="user" />)
    const icon = container.querySelector('.lh-avatar__icon')
    expect(icon).not.toBeNull()
    expect(icon?.className).toContain('lh-icon--user')
    expect(container.querySelector('.lh-avatar__text')).toBeNull()
  })

  it('icon 为 ReactNode 时原样渲染', () => {
    const { container } = render(<LhAvatar icon={<b>头像</b>} />)
    const icon = container.querySelector('.lh-avatar__icon')
    expect(icon).not.toBeNull()
    expect(icon?.textContent).toContain('头像')
  })

  it('src/icon/text 全部缺省时渲染 children 兜底', () => {
    const { container } = render(
      <LhAvatar>
        <span>自定义</span>
      </LhAvatar>,
    )
    expect(container.querySelector('.lh-avatar__text')).toBeNull()
    expect(container.querySelector('.lh-avatar')?.textContent).toContain('自定义')
  })

  it('文字分支输出 role="img" 并取 alt 为无障碍名称', () => {
    const { container } = render(<LhAvatar text="水墨" alt="水墨头像" />)
    const root = container.querySelector('.lh-avatar')
    expect(root?.getAttribute('role')).toBe('img')
    expect(root?.getAttribute('aria-label')).toBe('水墨头像')
  })

  it('图片分支不输出冗余 role，alt 缺省时依次取 text 兜底', () => {
    const { container } = render(<LhAvatar src="/avatars/ink.png" text="水墨" />)
    expect(container.querySelector('.lh-avatar')?.getAttribute('role')).toBeNull()
    expect(container.querySelector('.lh-avatar__img')?.getAttribute('alt')).toBe('水墨')
  })

  it('fit 作用于图片的 objectFit', () => {
    const { container } = render(<LhAvatar src="/avatars/ink.png" fit="contain" />)
    const style = (container.querySelector('.lh-avatar__img') as HTMLImageElement)?.style
    expect(style?.objectFit).toBe('contain')
  })
})
