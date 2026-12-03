import { describe, expect, it, vi } from 'vitest'
import { render, fireEvent, act } from '@testing-library/react'
import { LhImagePreview } from '../../src/components/image-preview'
import type {
  LhImagePreviewProps,
  LhImagePreviewRef,
} from '../../src/components/image-preview'

const IMAGES = ['ink-1.jpg', 'ink-2.jpg', 'ink-3.jpg']

/** portal 渲染到 document.body，统一从 body 查根元素 */
function root(): HTMLElement {
  return document.querySelector('.lh-image-preview') as HTMLElement
}

function wrapper(): HTMLElement {
  return document.querySelector('.lh-image-preview__wrapper') as HTMLElement
}

function image(): HTMLImageElement {
  return document.querySelector('.lh-image-preview__image') as HTMLImageElement
}

function indexText(): HTMLElement | null {
  return document.querySelector('.lh-image-preview__index')
}

function closeBtn(): HTMLElement | null {
  return document.querySelector('.lh-image-preview__close')
}

function navPrev(): HTMLElement | null {
  return document.querySelector('.lh-image-preview__nav--prev')
}

function navNext(): HTMLElement | null {
  return document.querySelector('.lh-image-preview__nav--next')
}

/**
 * 非受控形态渲染 + 命令式打开到手指定下标（交互类用例统一口径）。
 * 受控语义另见 modelValue 用例。
 */
function renderOpened(
  initial = 0,
  props: Omit<LhImagePreviewProps, 'images'> = {},
  ref: { current: LhImagePreviewRef | null } = { current: null },
) {
  render(<LhImagePreview ref={ref} images={IMAGES} {...props} />)
  act(() => ref.current?.open(initial))
}

describe('LhImagePreview', () => {
  it('默认关闭态：根挂载但无 --visible，无图片节点', () => {
    act(() => {
      render(<LhImagePreview images={IMAGES} />)
    })
    expect(root()).not.toBeNull()
    expect(root()).toHaveClass('lh-image-preview')
    expect(root()).not.toHaveClass('lh-image-preview--visible')
    expect(image()).toBeNull()
    expect(indexText()).toBeNull()
    expect(closeBtn()).toBeNull()
  })

  it('受控 modelValue 切换：0 打开、2 切图、-1 关闭', () => {
    const { rerender } = render(<LhImagePreview images={IMAGES} modelValue={0} />)
    expect(root()).toHaveClass('lh-image-preview--visible')
    expect(image().getAttribute('src')).toBe('ink-1.jpg')

    rerender(<LhImagePreview images={IMAGES} modelValue={2} />)
    expect(image().getAttribute('src')).toBe('ink-3.jpg')

    rerender(<LhImagePreview images={IMAGES} modelValue={-1} />)
    expect(root()).not.toHaveClass('lh-image-preview--visible')
  })

  it('越界 modelValue 经 resolveImagePreviewIndex 归一（loop 下取模）', () => {
    render(<LhImagePreview images={IMAGES} modelValue={5} />)
    expect(image().getAttribute('src')).toBe('ink-3.jpg')
    expect(indexText()?.textContent).toBe('3 / 3')
  })

  it('空图片列表：永不打开', () => {
    const onIndexChange = vi.fn()
    const ref = { current: null as LhImagePreviewRef | null }
    render(<LhImagePreview ref={ref} images={[]} onIndexChange={onIndexChange} />)
    act(() => ref.current?.open(0))
    expect(root()).not.toHaveClass('lh-image-preview--visible')
    expect(onIndexChange).not.toHaveBeenCalled()
  })

  it('下标文案：getImagePreviewIndexText 输出「i / N」', () => {
    renderOpened(1)
    expect(indexText()?.textContent).toBe('2 / 3')
  })

  it('aria：role=dialog + 兜底「图片预览 第 i / N 张」', () => {
    renderOpened(1)
    const el = root()
    expect(el.getAttribute('role')).toBe('dialog')
    expect(el.getAttribute('aria-modal')).toBe('true')
    expect(el.getAttribute('aria-label')).toBe('图片预览 第 2 / 3 张')
  })

  it('aria：label prop 覆盖兜底文案', () => {
    render(<LhImagePreview images={IMAGES} modelValue={0} label="水墨长卷" />)
    expect(root().getAttribute('aria-label')).toBe('水墨长卷')
    expect(image().getAttribute('alt')).toBe('水墨长卷')
  })

  it('翻页按钮：多图显示，点击 prev / next 触发 onIndexChange 与切图', () => {
    const onIndexChange = vi.fn()
    renderOpened(1, { onIndexChange })
    expect(navPrev()).not.toBeNull()
    expect(navNext()).not.toBeNull()
    act(() => {
      fireEvent.click(navNext() as HTMLElement)
    })
    expect(onIndexChange).toHaveBeenLastCalledWith(2)
    expect(image().getAttribute('src')).toBe('ink-3.jpg')
    act(() => {
      fireEvent.click(navPrev() as HTMLElement)
    })
    expect(onIndexChange).toHaveBeenLastCalledWith(1)
    expect(image().getAttribute('src')).toBe('ink-2.jpg')
  })

  it('loop 默认 true：末页 next 回到首页', () => {
    const onIndexChange = vi.fn()
    renderOpened(2, { onIndexChange })
    act(() => {
      fireEvent.click(navNext() as HTMLElement)
    })
    expect(onIndexChange).toHaveBeenLastCalledWith(0)
    expect(image().getAttribute('src')).toBe('ink-1.jpg')
  })

  it('loop=false：末页 next / 首页 prev 隐藏按钮', () => {
    const { rerender } = render(<LhImagePreview images={IMAGES} modelValue={0} loop={false} />)
    expect(navPrev()).toBeNull()
    expect(navNext()).not.toBeNull()

    rerender(<LhImagePreview images={IMAGES} modelValue={2} loop={false} />)
    expect(navPrev()).not.toBeNull()
    expect(navNext()).toBeNull()
  })

  it('loop=false 单图：双按钮都不渲染', () => {
    render(<LhImagePreview images={['only.jpg']} modelValue={0} loop={false} />)
    expect(navPrev()).toBeNull()
    expect(navNext()).toBeNull()
  })

  it('命令式 open / close（ref，非受控）', () => {
    const onIndexChange = vi.fn()
    const onClose = vi.fn()
    const ref = { current: null as LhImagePreviewRef | null }
    render(
      <LhImagePreview
        ref={ref}
        images={IMAGES}
        onIndexChange={onIndexChange}
        onClose={onClose}
      />,
    )
    act(() => ref.current?.open())
    expect(root()).toHaveClass('lh-image-preview--visible')
    expect(image().getAttribute('src')).toBe('ink-1.jpg')
    expect(onIndexChange).toHaveBeenLastCalledWith(0)

    act(() => ref.current?.open(2))
    expect(image().getAttribute('src')).toBe('ink-3.jpg')
    expect(onIndexChange).toHaveBeenLastCalledWith(2)

    act(() => ref.current?.close())
    expect(root()).not.toHaveClass('lh-image-preview--visible')
    expect(onClose).toHaveBeenCalledTimes(1)

    // 已关闭再 close：不重复触发 onClose
    act(() => ref.current?.close())
    expect(onClose).toHaveBeenCalledTimes(1)
  })

  it('open 越界参数经归一钳制（非 loop 末页兜底）', () => {
    const ref = { current: null as LhImagePreviewRef | null }
    render(<LhImagePreview ref={ref} images={IMAGES} loop={false} />)
    act(() => ref.current?.open(99))
    expect(image().getAttribute('src')).toBe('ink-3.jpg')
  })

  it('键盘 ←/→ 翻页、Escape 关闭', () => {
    const onIndexChange = vi.fn()
    const onClose = vi.fn()
    renderOpened(0, { onIndexChange, onClose })
    const el = root()
    act(() => {
      fireEvent.keyDown(el, { key: 'ArrowRight' })
    })
    expect(onIndexChange).toHaveBeenLastCalledWith(1)
    act(() => {
      fireEvent.keyDown(el, { key: 'ArrowLeft' })
    })
    expect(onIndexChange).toHaveBeenLastCalledWith(0)
    act(() => {
      fireEvent.keyDown(el, { key: 'Escape' })
    })
    expect(onClose).toHaveBeenCalledTimes(1)
    expect(root()).not.toHaveClass('lh-image-preview--visible')
  })

  it('关闭态按键不导航', () => {
    const onIndexChange = vi.fn()
    const onClose = vi.fn()
    render(<LhImagePreview images={IMAGES} onIndexChange={onIndexChange} onClose={onClose} />)
    act(() => {
      fireEvent.keyDown(root(), { key: 'ArrowRight' })
    })
    expect(onIndexChange).not.toHaveBeenCalled()
    act(() => {
      fireEvent.keyDown(root(), { key: 'Escape' })
    })
    expect(onClose).not.toHaveBeenCalled()
  })

  it('closeOnPressOverlay 默认 true：点击遮罩关闭', () => {
    const onClose = vi.fn()
    renderOpened(0, { onClose })
    act(() => {
      fireEvent.click(document.querySelector('.lh-image-preview__overlay') as HTMLElement)
    })
    expect(onClose).toHaveBeenCalledTimes(1)
    expect(root()).not.toHaveClass('lh-image-preview--visible')
  })

  it('closeOnPressOverlay=false：点击遮罩不关闭', () => {
    const onClose = vi.fn()
    renderOpened(0, { closeOnPressOverlay: false, onClose })
    act(() => {
      fireEvent.click(document.querySelector('.lh-image-preview__overlay') as HTMLElement)
    })
    expect(onClose).not.toHaveBeenCalled()
    expect(root()).toHaveClass('lh-image-preview--visible')
  })

  it('受控语义：Escape 触发 onClose，但显隐仍由 modelValue 决定', () => {
    const onClose = vi.fn()
    render(<LhImagePreview images={IMAGES} modelValue={0} onClose={onClose} />)
    act(() => {
      fireEvent.keyDown(root(), { key: 'Escape' })
    })
    expect(onClose).toHaveBeenCalledTimes(1)
    // 外部未改 modelValue，仍保持打开
    expect(root()).toHaveClass('lh-image-preview--visible')
  })

  it('showClose=false：不渲染关闭按钮', () => {
    renderOpened(0, { showClose: false })
    expect(closeBtn()).toBeNull()
  })

  it('showIndex=false：不渲染下标指示', () => {
    renderOpened(0, { showIndex: false })
    expect(indexText()).toBeNull()
  })

  it('showClose 按钮点击关闭并带 aria-label', () => {
    const onClose = vi.fn()
    renderOpened(0, { onClose })
    const btn = closeBtn() as HTMLElement
    expect(btn.getAttribute('aria-label')).toBe('关闭图片预览')
    act(() => {
      fireEvent.click(btn)
    })
    expect(onClose).toHaveBeenCalledTimes(1)
    expect(root()).not.toHaveClass('lh-image-preview--visible')
  })

  it('滚轮缩放：向上放大（钳制到 maxZoom）、向下复位到 minZoom', () => {
    renderOpened(0, { maxZoom: 3 })
    const el = wrapper()
    act(() => {
      fireEvent.wheel(el, { deltaY: -100 })
    })
    // exp(100 * 0.0015) ≈ 1.1618
    expect(image().style.transform).toMatch(/scale\(1\.16/)
    // 连续放大钳制到 maxZoom=3
    act(() => {
      fireEvent.wheel(el, { deltaY: -3000 })
    })
    expect(image().style.transform).toContain('scale(3)')
    // 缩小不低于 minZoom=1
    act(() => {
      fireEvent.wheel(el, { deltaY: 3000 })
    })
    expect(image().style.transform).toMatch(/scale\(1\)$/)
  })

  it('滚轮事件被 preventDefault（阻止页面滚动）', () => {
    renderOpened(0)
    const el = wrapper()
    let prevented = false
    el.addEventListener(
      'wheel',
      (event) => {
        prevented = event.defaultPrevented
      },
      { passive: false },
    )
    act(() => {
      fireEvent.wheel(el, { deltaY: -100 })
    })
    expect(prevented).toBe(true)
  })

  it('拖拽平移：放大后跟手平移，松手经 clampPan 钳制（jsdom 零尺寸回零）', () => {
    renderOpened(0)
    const el = wrapper()
    act(() => {
      fireEvent.wheel(el, { deltaY: -100 })
    })
    act(() => {
      fireEvent.pointerDown(el, { clientX: 100, clientY: 100, pointerId: 1 })
    })
    act(() => {
      fireEvent.pointerMove(el, { clientX: 130, clientY: 140, pointerId: 1 })
    })
    expect(image().style.transform).toContain('translate(30px, 40px)')
    act(() => {
      fireEvent.pointerUp(el, { clientX: 130, clientY: 140, pointerId: 1 })
    })
    expect(image().style.transform).toMatch(/translate\(0px, 0px\) scale\(1\.16/)
  })

  it('水平滑动翻页：左滑 next、右滑 prev（阈值 50px，未达阈值回位）', () => {
    const onIndexChange = vi.fn()
    renderOpened(0, { onIndexChange })
    const el = wrapper()
    act(() => {
      fireEvent.pointerDown(el, { clientX: 200, pointerId: 1 })
      fireEvent.pointerUp(el, { clientX: 100, pointerId: 1 })
    })
    expect(onIndexChange).toHaveBeenLastCalledWith(1)
    expect(image().getAttribute('src')).toBe('ink-2.jpg')

    act(() => {
      fireEvent.pointerDown(el, { clientX: 200, pointerId: 1 })
      fireEvent.pointerUp(el, { clientX: 260, pointerId: 1 })
    })
    expect(onIndexChange).toHaveBeenLastCalledWith(0)
    expect(image().getAttribute('src')).toBe('ink-1.jpg')

    // 未达阈值：不翻页（open(0) 本身算 1 次，两次翻页各 1 次，共 3 次）
    act(() => {
      fireEvent.pointerDown(el, { clientX: 200, pointerId: 1 })
      fireEvent.pointerUp(el, { clientX: 240, pointerId: 1 })
    })
    expect(onIndexChange).toHaveBeenCalledTimes(3)
    expect(image().style.transform).toContain('translate(0px, 0px)')
  })

  it('滑动动画时长：swipeDuration 透传到图片过渡', () => {
    renderOpened(0, { swipeDuration: 500 })
    expect(image().style.transition).toContain('500ms')
  })

  it('双指缩放：以指针间距比例换算并钳制到 maxZoom', () => {
    renderOpened(0, { maxZoom: 3 })
    const el = wrapper()
    // 双指落下：基准距离 100
    act(() => {
      fireEvent.pointerDown(el, { clientX: 100, clientY: 100, pointerId: 1 })
      fireEvent.pointerDown(el, { clientX: 200, clientY: 100, pointerId: 2 })
    })
    // 撑开到 300：scale = 1 * 300 / 100 = 3
    act(() => {
      fireEvent.pointerMove(el, { clientX: 0, clientY: 100, pointerId: 1 })
      fireEvent.pointerMove(el, { clientX: 300, clientY: 100, pointerId: 2 })
    })
    expect(image().style.transform).toContain('scale(3)')
    // 双指收拢到 50：scale 钳制到 minZoom=1
    act(() => {
      fireEvent.pointerMove(el, { clientX: 120, clientY: 100, pointerId: 1 })
      fireEvent.pointerMove(el, { clientX: 170, clientY: 100, pointerId: 2 })
    })
    expect(image().style.transform).toMatch(/scale\(1\)$/)
  })

  it('切图后缩放 / 平移复位（transform 回到 scale(1) translate(0,0)）', () => {
    renderOpened(0)
    const el = wrapper()
    act(() => {
      fireEvent.wheel(el, { deltaY: -100 })
    })
    expect(image().style.transform).toMatch(/scale\(1\.16/)
    // 翻页 -> 复位
    act(() => {
      fireEvent.click(navNext() as HTMLElement)
    })
    expect(image().style.transform).toBe('translate(0px, 0px) scale(1)')
  })

  it('swipe 期间的滑动反馈禁用过渡（dragging 时 transition: none）', () => {
    renderOpened(0)
    const el = wrapper()
    act(() => {
      fireEvent.pointerDown(el, { clientX: 200, pointerId: 1 })
    })
    expect(image().style.transition).toBe('none')
    act(() => {
      fireEvent.pointerUp(el, { clientX: 100, pointerId: 1 })
    })
    expect(image().style.transition).toContain('300ms')
  })
})
