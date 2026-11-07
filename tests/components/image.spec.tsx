import { describe, it, expect, vi } from 'vitest'
import { render, fireEvent } from '@testing-library/react'
import { LhImage, LhImageViewer } from '@/components/image'

describe('LhImage', () => {
  it('渲染图片，默认 cover 裁切与 decoding=async', () => {
    const { container } = render(<LhImage src="/images/ink.png" alt="水墨" />)
    const root = container.querySelector('.lh-image')
    expect(root).not.toBeNull()
    const img = container.querySelector('.lh-image__inner')
    expect(img).not.toBeNull()
    expect(img?.getAttribute('src')).toBe('/images/ink.png')
    expect(img?.getAttribute('alt')).toBe('水墨')
    expect(img?.className).toContain('lh-image__inner--cover')
    expect(img?.getAttribute('decoding')).toBe('async')
  })

  it('fit 修饰类随 prop 切换', () => {
    const { container } = render(<LhImage src="/images/ink.png" alt="水墨" fit="contain" />)
    expect(container.querySelector('.lh-image__inner')?.className).toContain('lh-image__inner--contain')
  })

  it('lazy 开启原生 loading="lazy"，缺省不输出该属性', () => {
    const lazy = render(<LhImage src="/images/ink.png" alt="水墨" lazy />)
    expect(lazy.container.querySelector('.lh-image__inner')?.getAttribute('loading')).toBe('lazy')
    const eager = render(<LhImage src="/images/ink.png" alt="水墨" />)
    expect(eager.container.querySelector('.lh-image__inner')?.getAttribute('loading')).toBeNull()
  })

  it('onLoad 在图片加载成功时触发', () => {
    const onLoad = vi.fn()
    const { container } = render(<LhImage src="/images/ink.png" alt="水墨" onLoad={onLoad} />)
    fireEvent.load(container.querySelector('.lh-image__inner') as HTMLImageElement)
    expect(onLoad).toHaveBeenCalledTimes(1)
  })

  it('加载失败后切换为失败占位并触发 onError', () => {
    const onError = vi.fn()
    const { container } = render(<LhImage src="/missing.png" alt="水墨" onError={onError} />)
    expect(container.querySelector('.lh-image__inner')).not.toBeNull()
    fireEvent.error(container.querySelector('.lh-image__inner') as HTMLImageElement)
    expect(onError).toHaveBeenCalledTimes(1)
    expect(container.querySelector('.lh-image__inner')).toBeNull()
    expect(container.querySelector('.lh-image--error')).not.toBeNull()
    expect(container.querySelector('.lh-image__error')).toHaveTextContent('加载失败')
  })

  it('error prop 覆盖默认失败占位文案（对应 plus 的 #error 插槽）', () => {
    const { container } = render(
      <LhImage src="/missing.png" alt="水墨" error={<b>自定义占位</b>} />,
    )
    fireEvent.error(container.querySelector('.lh-image__inner') as HTMLImageElement)
    expect(container.querySelector('.lh-image__error')?.textContent).toContain('自定义占位')
  })

  it('src 变化后失败标记重置，重新走图片分支', () => {
    const { container, rerender } = render(<LhImage src="/missing.png" alt="水墨" />)
    fireEvent.error(container.querySelector('.lh-image__inner') as HTMLImageElement)
    expect(container.querySelector('.lh-image__error')).not.toBeNull()
    rerender(<LhImage src="/images/ink.png" alt="水墨" />)
    expect(container.querySelector('.lh-image__inner')).not.toBeNull()
    expect(container.querySelector('.lh-image__error')).toBeNull()
  })

  it('preview 开启时点击图片打开全屏预览器（portal 到 body）', () => {
    const { container } = render(
      <LhImage src="/images/ink.png" alt="水墨" preview />,
    )
    expect(document.body.querySelector('.lh-image-viewer')).toBeNull()
    fireEvent.click(container.querySelector('.lh-image__inner') as HTMLImageElement)
    const viewer = document.body.querySelector('.lh-image-viewer')
    expect(viewer).not.toBeNull()
    expect(viewer?.getAttribute('role')).toBe('dialog')
    expect(viewer?.getAttribute('aria-modal')).toBe('true')
    expect(document.body.querySelector('.lh-image-viewer__img')?.getAttribute('src')).toBe(
      '/images/ink.png',
    )
  })

  it('未开启 preview 时点击图片不打开预览器', () => {
    const { container } = render(<LhImage src="/images/ink.png" alt="水墨" />)
    fireEvent.click(container.querySelector('.lh-image__inner') as HTMLImageElement)
    expect(document.body.querySelector('.lh-image-viewer')).toBeNull()
  })

  it('previewSrcList 传入时预览器展示列表首图', () => {
    const { container } = render(
      <LhImage
        src="/images/thumb.png"
        alt="水墨"
        preview
        previewSrcList={['/images/a.png', '/images/b.png']}
      />,
    )
    fireEvent.click(container.querySelector('.lh-image__inner') as HTMLImageElement)
    expect(document.body.querySelector('.lh-image-viewer__img')?.getAttribute('src')).toBe(
      '/images/a.png',
    )
  })

  it('关闭按钮与 Esc 均可关闭预览器（内部接线 closeViewer）', () => {
    const { container } = render(<LhImage src="/images/ink.png" alt="水墨" preview />)
    fireEvent.click(container.querySelector('.lh-image__inner') as HTMLImageElement)
    expect(document.body.querySelector('.lh-image-viewer')).not.toBeNull()
    fireEvent.click(document.body.querySelector('.lh-image-viewer__close') as HTMLButtonElement)
    expect(document.body.querySelector('.lh-image-viewer')).toBeNull()

    // 关闭后可再次打开；Esc 同样触发关闭
    fireEvent.click(container.querySelector('.lh-image__inner') as HTMLImageElement)
    expect(document.body.querySelector('.lh-image-viewer')).not.toBeNull()
    fireEvent.keyDown(document.body.querySelector('.lh-image-viewer') as HTMLElement, {
      key: 'Escape',
    })
    expect(document.body.querySelector('.lh-image-viewer')).toBeNull()
  })

  it('sx 落到根元素行内样式', () => {
    const { container } = render(<LhImage src="/images/ink.png" alt="水墨" sx={{ w: 240 }} />)
    expect((container.querySelector('.lh-image') as HTMLElement)?.style.width).toBe('240px')
  })
})

describe('LhImageViewer', () => {
  it('渲染即打开：画布展示初始下标的图片', () => {
    const { unmount } = render(
      <LhImageViewer images={['/images/a.png', '/images/b.png']} initialIndex={1} />,
    )
    expect(document.body.querySelector('.lh-image-viewer__img')?.getAttribute('src')).toBe(
      '/images/b.png',
    )
    unmount()
    expect(document.body.querySelector('.lh-image-viewer')).toBeNull()
  })

  it('多图时渲染左右切换按钮，next / prev 循环切图并触发 onSwitch', () => {
    const onSwitch = vi.fn()
    render(
      <LhImageViewer images={['/images/a.png', '/images/b.png']} onSwitch={onSwitch} />,
    )
    const prev = document.body.querySelector('.lh-image-viewer__nav--prev') as HTMLButtonElement
    const next = document.body.querySelector('.lh-image-viewer__nav--next') as HTMLButtonElement
    // 从第 0 张 prev 循环到末张
    fireEvent.click(prev)
    expect(document.body.querySelector('.lh-image-viewer__img')?.getAttribute('src')).toBe(
      '/images/b.png',
    )
    expect(onSwitch).toHaveBeenLastCalledWith(1)
    fireEvent.click(next)
    expect(document.body.querySelector('.lh-image-viewer__img')?.getAttribute('src')).toBe(
      '/images/a.png',
    )
    expect(onSwitch).toHaveBeenLastCalledWith(0)
  })

  it('单图时不渲染切换按钮', () => {
    render(<LhImageViewer images={['/images/a.png']} />)
    expect(document.body.querySelector('.lh-image-viewer__nav--prev')).toBeNull()
    expect(document.body.querySelector('.lh-image-viewer__nav--next')).toBeNull()
  })

  it('工具栏缩放 / 旋转改变预览图 transform（core 纯函数驱动）', () => {
    render(<LhImageViewer images={['/images/a.png']} />)
    const img = document.body.querySelector('.lh-image-viewer__img') as HTMLElement
    expect(img.style.transform).toBe('scale(1) rotate(0deg)')
    // 工具栏顺序：缩小 / 放大 / 旋转，放大一档：+0.25
    fireEvent.click(
      document.body.querySelectorAll('.lh-image-viewer__tool')[1] as HTMLButtonElement,
    )
    expect(img.style.transform).toBe('scale(1.25) rotate(0deg)')
    // 旋转一档：+90°
    fireEvent.click(
      document.body.querySelectorAll('.lh-image-viewer__tool')[2] as HTMLButtonElement,
    )
    expect(img.style.transform).toBe('scale(1.25) rotate(90deg)')
  })

  it('方向键切图（← / →）', () => {
    const onSwitch = vi.fn()
    render(<LhImageViewer images={['/images/a.png', '/images/b.png']} onSwitch={onSwitch} />)
    const viewer = document.body.querySelector('.lh-image-viewer') as HTMLElement
    fireEvent.keyDown(viewer, { key: 'ArrowRight' })
    expect(document.body.querySelector('.lh-image-viewer__img')?.getAttribute('src')).toBe(
      '/images/b.png',
    )
    fireEvent.keyDown(viewer, { key: 'ArrowLeft' })
    expect(document.body.querySelector('.lh-image-viewer__img')?.getAttribute('src')).toBe(
      '/images/a.png',
    )
    expect(onSwitch).toHaveBeenCalledTimes(2)
  })

  it('Esc 触发 onClose（组件本身不受控，卸载交给外层条件渲染）', () => {
    const onClose = vi.fn()
    render(<LhImageViewer images={['/images/a.png']} onClose={onClose} />)
    fireEvent.keyDown(document.body.querySelector('.lh-image-viewer') as HTMLElement, {
      key: 'Escape',
    })
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('dialog 语义与预览器无障碍名称（core getImageViewerAria）', () => {
    render(<LhImageViewer images={['/images/a.png']} />)
    const viewer = document.body.querySelector('.lh-image-viewer')
    expect(viewer?.getAttribute('role')).toBe('dialog')
    expect(viewer?.getAttribute('aria-modal')).toBe('true')
    expect(viewer?.getAttribute('aria-label')).toBe('预览图片')
  })
})
