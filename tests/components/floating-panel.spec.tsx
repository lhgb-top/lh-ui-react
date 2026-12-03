import { afterEach, describe, expect, it, vi } from 'vitest'
import { render, fireEvent, act } from '@testing-library/react'
import { LhFloatingPanel } from '@/components/floating-panel'

/**
 * jsdom 默认视口高度 768：默认锚点 [60, '40%'] 换算为
 * [60, (768 * 40) / 100]（core 的 anchorToPx 口径），期望值用同一
 * 算式动态推导，不写死浮点。
 */
const VIEWPORT_HEIGHT = 768
const DEFAULT_FIRST = 60
const DEFAULT_SECOND = (VIEWPORT_HEIGHT * 40) / 100

/** 默认锚点的根 */
function root(): HTMLElement {
  return document.querySelector('.lh-floating-panel') as HTMLElement
}

function header(): HTMLElement {
  return document.querySelector('.lh-floating-panel__header') as HTMLElement
}

function handle(): HTMLElement | null {
  return document.querySelector('.lh-floating-panel__handle')
}

function content(): HTMLElement {
  return document.querySelector('.lh-floating-panel__content') as HTMLElement
}

/** 起拖 → 跟手 → 松手（统一三段） */
function drag(startY: number, endY: number, pointerId = 1) {
  act(() => {
    fireEvent.pointerDown(header(), { clientY: startY, pointerId, button: 0 })
  })
  act(() => {
    fireEvent.pointerMove(document, { clientY: endY, pointerId })
  })
  act(() => {
    fireEvent.pointerUp(document, { pointerId })
  })
}

describe('LhFloatingPanel', () => {
  afterEach(() => {
    document.body.innerHTML = ''
  })

  it('默认渲染：根类 + 默认档位高度（首锚点 60px）', () => {
    act(() => {
      render(
        <LhFloatingPanel>
          <p>面板内容</p>
        </LhFloatingPanel>,
      )
    })
    const el = root()
    expect(el).toHaveClass('lh-floating-panel')
    // 默认档 0 → 首锚点（最低高度）
    expect(el.style.height).toBe(`${DEFAULT_FIRST}px`)
    // 默认开启安全区留白与内容区拖拽
    expect(el).toHaveClass('lh-floating-panel--safe-area')
    expect(el).toHaveClass('lh-floating-panel--content-draggable')
    // 结构：头部把手 + 内容区
    expect(header()).not.toBeNull()
    expect(handle()).not.toBeNull()
    expect(content().textContent).toBe('面板内容')
  })

  it('默认锚点换算：[60, "40%"] → 受控第二档为视口 40%', () => {
    act(() => {
      render(<LhFloatingPanel modelValue={1} />)
    })
    expect(root().style.height).toBe(`${DEFAULT_SECOND}px`)
  })

  it('自定义锚点：纯 px 数组按升序换算档位高度', () => {
    act(() => {
      render(
        <LhFloatingPanel
          anchors={[300, 100, 200]}
          modelValue={2}
        />,
      )
    })
    // normalizeAnchors 升序去重后 [100, 200, 300]，档 2 → 300px
    expect(root().style.height).toBe('300px')
  })

  it('越界 modelValue 钳制到锚点区间（受控 9 → 末档）', () => {
    act(() => {
      render(
        <LhFloatingPanel
          anchors={[100, 200]}
          modelValue={9}
        />,
      )
    })
    expect(root().style.height).toBe('200px')
  })

  it('拖拽跟手：computeDragHeight 钳制 + --dragging 关过渡', () => {
    const onHeightChange = vi.fn()
    act(() => {
      render(
        <LhFloatingPanel
          anchors={[100, 300]}
          onHeightChange={onHeightChange}
        />,
      )
    })
    act(() => {
      fireEvent.pointerDown(header(), { clientY: 300, pointerId: 1, button: 0 })
    })
    // 起拖即进拖拽态（关过渡）
    expect(root()).toHaveClass('lh-floating-panel--dragging')

    act(() => {
      fireEvent.pointerMove(document, { clientY: 150, pointerId: 1 })
    })
    // 100 + (300 - 150) = 250，落在锚点区间内
    expect(root().style.height).toBe('250px')
    expect(onHeightChange).toHaveBeenLastCalledWith(250)

    act(() => {
      fireEvent.pointerUp(document, { pointerId: 1 })
    })
    expect(root()).not.toHaveClass('lh-floating-panel--dragging')
  })

  it('拖拽越界钳制：不超过最大锚点', () => {
    act(() => {
      render(<LhFloatingPanel anchors={[100, 300]} />)
    })
    act(() => {
      fireEvent.pointerDown(header(), { clientY: 500, pointerId: 1, button: 0 })
    })
    act(() => {
      fireEvent.pointerMove(document, { clientY: 0, pointerId: 1 })
    })
    // 100 + (500 - 0) = 600 → 钳到 300
    expect(root().style.height).toBe('300px')
    act(() => {
      fireEvent.pointerUp(document, { pointerId: 1 })
    })
  })

  it('松手吸附：跟手高度 → 最近锚点，提交档位并回灌终值高度', () => {
    const onIndexChange = vi.fn()
    const onHeightChange = vi.fn()
    act(() => {
      render(
        <LhFloatingPanel
          anchors={[100, 300]}
          onIndexChange={onIndexChange}
          onHeightChange={onHeightChange}
        />,
      )
    })
    // 起始档 0（100px），拖到映射高度 260 → 最近锚点 300（档 1）
    drag(300, 140)
    expect(onIndexChange).toHaveBeenCalledWith(1)
    expect(onHeightChange).toHaveBeenLastCalledWith(300)
    expect(root().style.height).toBe('300px')
  })

  it('松手回弹同档：档位不变不触发 onIndexChange，仍回灌高度', () => {
    const onIndexChange = vi.fn()
    const onHeightChange = vi.fn()
    act(() => {
      render(
        <LhFloatingPanel
          anchors={[100, 300]}
          onIndexChange={onIndexChange}
          onHeightChange={onHeightChange}
        />,
      )
    })
    // 跟手高度 110 → 仍最近档 0
    drag(300, 290)
    expect(onIndexChange).not.toHaveBeenCalled()
    expect(onHeightChange).toHaveBeenLastCalledWith(100)
    expect(root().style.height).toBe('100px')
  })

  it('非受控语义：松手吸附后内部档位推进（高度持久）', () => {
    const onIndexChange = vi.fn()
    act(() => {
      render(
        <LhFloatingPanel
          anchors={[100, 300]}
          onIndexChange={onIndexChange}
        />,
      )
    })
    drag(300, 100)
    expect(onIndexChange).toHaveBeenCalledWith(1)
    expect(root().style.height).toBe('300px')
    // 再拖回低档：起点高度取当前档（300）
    drag(200, 390)
    expect(onIndexChange).toHaveBeenLastCalledWith(0)
    expect(root().style.height).toBe('100px')
  })

  it('受控语义：modelValue 不回灌时高度不随拖拽改变', () => {
    const onIndexChange = vi.fn()
    act(() => {
      render(
        <LhFloatingPanel
          anchors={[100, 300]}
          modelValue={1}
          onIndexChange={onIndexChange}
        />,
      )
    })
    expect(root().style.height).toBe('300px')
    // 起始高度 300（受控档 1），向下拖（clientY 增大）收低到最小锚点
    drag(500, 800)
    // 松手吸附回档 0，onIndexChange 触发，但受控值仍为 1 → 高度不回灌
    expect(onIndexChange).toHaveBeenLastCalledWith(0)
    expect(root().style.height).toBe('300px')
  })

  it('disabled：根 --disabled + 拖拽无响应', () => {
    const onIndexChange = vi.fn()
    const onHeightChange = vi.fn()
    act(() => {
      render(
        <LhFloatingPanel
          anchors={[100, 300]}
          disabled
          onIndexChange={onIndexChange}
          onHeightChange={onHeightChange}
        />,
      )
    })
    expect(root()).toHaveClass('lh-floating-panel--disabled')
    drag(300, 100)
    expect(onIndexChange).not.toHaveBeenCalled()
    expect(onHeightChange).not.toHaveBeenCalled()
    expect(root().style.height).toBe('100px')
    expect(root()).not.toHaveClass('lh-floating-panel--dragging')
  })

  it('safeAreaInsetBottom=false：无 --safe-area 修饰', () => {
    act(() => {
      render(<LhFloatingPanel safeAreaInsetBottom={false} />)
    })
    expect(root()).not.toHaveClass('lh-floating-panel--safe-area')
    expect(root().style.height).toBe(`${DEFAULT_FIRST}px`)
  })

  it('contentDraggable=false：仅头部可拖（内容区不挂起拖）', () => {
    const onIndexChange = vi.fn()
    act(() => {
      render(
        <LhFloatingPanel
          anchors={[100, 300]}
          contentDraggable={false}
          onIndexChange={onIndexChange}
        />,
      )
    })
    expect(root()).not.toHaveClass('lh-floating-panel--content-draggable')
    act(() => {
      fireEvent.pointerDown(content(), { clientY: 300, pointerId: 1, button: 0 })
    })
    expect(root()).not.toHaveClass('lh-floating-panel--dragging')
    act(() => {
      fireEvent.pointerMove(document, { clientY: 100, pointerId: 1 })
    })
    act(() => {
      fireEvent.pointerUp(document, { pointerId: 1 })
    })
    expect(onIndexChange).not.toHaveBeenCalled()
    expect(root().style.height).toBe('100px')
  })

  it('contentDraggable=true：内容区起拖同样跟手吸附', () => {
    const onIndexChange = vi.fn()
    act(() => {
      render(
        <LhFloatingPanel
          anchors={[100, 300]}
          onIndexChange={onIndexChange}
        />,
      )
    })
    act(() => {
      fireEvent.pointerDown(content(), { clientY: 300, pointerId: 1, button: 0 })
    })
    expect(root()).toHaveClass('lh-floating-panel--dragging')
    act(() => {
      fireEvent.pointerMove(document, { clientY: 100, pointerId: 1 })
    })
    act(() => {
      fireEvent.pointerUp(document, { pointerId: 1 })
    })
    expect(onIndexChange).toHaveBeenCalledWith(1)
    expect(root().style.height).toBe('300px')
  })

  it('非主键不起拖（右键交给浏览器上下文）', () => {
    act(() => {
      render(<LhFloatingPanel anchors={[100, 300]} />)
    })
    act(() => {
      fireEvent.pointerDown(header(), { clientY: 300, pointerId: 1, button: 2 })
    })
    expect(root()).not.toHaveClass('lh-floating-panel--dragging')
  })

  it('renderHeader：自定义头部内容（对齐 header slot）', () => {
    act(() => {
      render(<LhFloatingPanel renderHeader={() => <strong>拖我</strong>} />)
    })
    expect(handle()).toBeNull()
    expect(header().textContent).toBe('拖我')
  })

  it('aria：兜底「悬浮面板 第 i / N 档」，label 覆盖', () => {
    const first = render(<LhFloatingPanel modelValue={1} />)
    const el = root()
    expect(el.getAttribute('role')).toBe('region')
    expect(el.getAttribute('aria-label')).toBe(`悬浮面板 第 2 / 2 档`)
    first.unmount()

    act(() => {
      render(<LhFloatingPanel label="筛选面板" />)
    })
    expect(root().getAttribute('aria-label')).toBe('筛选面板')
  })

  it('sx 透传为根内联样式', () => {
    act(() => {
      render(<LhFloatingPanel sx={{ mt: '8px' }} />)
    })
    expect(root().style.marginTop).toBe('8px')
  })

  it('视口变化刷新锚点：resize 后百分比锚点换算随之更新', () => {
    act(() => {
      render(<LhFloatingPanel modelValue={1} />)
    })
    expect(root().style.height).toBe(`${DEFAULT_SECOND}px`)
    act(() => {
      window.innerHeight = 500
      window.dispatchEvent(new Event('resize'))
    })
    expect(root().style.height).toBe(`${(500 * 40) / 100}px`)
    act(() => {
      window.innerHeight = VIEWPORT_HEIGHT
      window.dispatchEvent(new Event('resize'))
    })
  })
})
