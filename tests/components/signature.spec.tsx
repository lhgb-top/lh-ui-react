import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { render, fireEvent, act } from '@testing-library/react'
import type { ComponentProps } from 'react'
import { LhSignature } from '@/components/signature'
import type { LhSignatureRef } from '@/components/signature'

/**
 * jsdom 无 canvas 实现：与 watermark 用例同款，桩 getContext / toDataURL。
 * mock ctx 的 save / restore 维护合成模式栈，便于断言橡皮擦的
 * destination-out 包裹与恢复。
 */
function mockCanvas() {
  const compositeStack: string[] = []
  const compositeLog: string[] = []
  let composite = 'source-over'
  const ctx = {
    lineWidth: 1,
    strokeStyle: '',
    fillStyle: '',
    lineCap: '',
    lineJoin: '',
    setLineDash: vi.fn(),
    beginPath: vi.fn(),
    moveTo: vi.fn(),
    quadraticCurveTo: vi.fn(),
    lineTo: vi.fn(),
    stroke: vi.fn(),
    clearRect: vi.fn(),
    fillRect: vi.fn(),
    save: vi.fn(() => compositeStack.push(composite)),
    restore: vi.fn(() => {
      const prev = compositeStack.pop()
      if (prev !== undefined) composite = prev
    }),
    // 合成模式：setter 记录赋值轨迹（橡皮擦断言用）
    get globalCompositeOperation() {
      return composite
    },
    set globalCompositeOperation(value: string) {
      composite = value
      compositeLog.push(value)
    },
  }
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue(
    ctx as unknown as CanvasRenderingContext2D,
  )
  const toDataURL = vi
    .spyOn(HTMLCanvasElement.prototype, 'toDataURL')
    .mockReturnValue('data:image/png;base64,MOCK')
  return { ctx, compositeLog, toDataURL }
}

type LhSignatureProps = ComponentProps<typeof LhSignature>
/** ref 容器（与 image-preview 用例同款手写 { current } 形态） */
type LhSignatureRefHandle = { current: LhSignatureRef | null }

/** 非受控渲染 + ref 句柄（命令式用例统一口径） */
function renderWithRef(
  props: LhSignatureProps = {},
  ref: LhSignatureRefHandle = { current: null },
) {
  const utils = render(<LhSignature ref={ref} {...props} />)
  const canvas = utils.container.querySelector('canvas') as HTMLCanvasElement
  return { ...utils, canvas, root: utils.container.firstElementChild as HTMLElement, ref }
}

/** 单笔绘制：down → move → up（点坐标映射为事件 client 坐标） */
function drawStroke(canvas: HTMLElement, points: Array<{ x: number; y: number }>, pointerId = 1) {
  const [start, ...rest] = points
  act(() => {
    fireEvent.pointerDown(canvas, {
      clientX: start.x,
      clientY: start.y,
      pointerId,
      button: 0,
    })
  })
  for (const point of rest) {
    act(() => {
      fireEvent.pointerMove(document, { clientX: point.x, clientY: point.y, pointerId })
    })
  }
  act(() => {
    fireEvent.pointerUp(document, { pointerId })
  })
}

describe('LhSignature', () => {
  let ctx: ReturnType<typeof mockCanvas>['ctx']
  let compositeLog: string[]
  let toDataURL: ReturnType<typeof mockCanvas>['toDataURL']

  beforeEach(() => {
    const mocked = mockCanvas()
    ctx = mocked.ctx
    compositeLog = mocked.compositeLog
    toDataURL = mocked.toDataURL
  })

  afterEach(() => {
    vi.restoreAllMocks()
    document.body.innerHTML = ''
  })

  it('默认渲染：根 lh-signature + canvas.__canvas + 空态 placeholder', () => {
    let container: HTMLElement | undefined
    act(() => {
      container = render(<LhSignature />).container
    })
    const root = container?.firstElementChild as HTMLElement
    expect(root).toHaveClass('lh-signature')
    const canvas = root.querySelector('canvas.lh-signature__canvas') as HTMLCanvasElement
    expect(canvas).not.toBeNull()
    // 根高度默认 200px（画布 css 高 100%）
    expect(root.style.height).toBe('200px')
    // 空态提示条件渲染
    const placeholder = root.querySelector('.lh-signature__placeholder') as HTMLElement
    expect(placeholder).not.toBeNull()
    expect(placeholder.textContent).toBe('请在此处签名')
    // 无障碍：role + 兜底名称
    expect(root.getAttribute('role')).toBe('img')
    expect(root.getAttribute('aria-label')).toBe('签名画布')
  })

  it('画布物理像素：height 透传 × dpr（jsdom dpr=1，css 宽 0 退化为 1）', () => {
    let container: HTMLElement | undefined
    act(() => {
      container = render(<LhSignature height={120} />).container
    })
    const canvas = container?.querySelector('canvas') as HTMLCanvasElement
    expect(canvas.getAttribute('height')).toBe('120')
    expect((container?.firstElementChild as HTMLElement)?.style.height).toBe('120px')
  })

  it('pointer 绘制序列：onStart / onSigning / onEnd 按归一点回调', () => {
    const onStart = vi.fn()
    const onSigning = vi.fn()
    const onEnd = vi.fn()
    let container: HTMLElement | undefined
    act(() => {
      container = render(
        <LhSignature
          onStart={onStart}
          onSigning={onSigning}
          onEnd={onEnd}
        />,
      ).container
    })
    const canvas = container?.querySelector('canvas') as HTMLCanvasElement

    act(() => {
      fireEvent.pointerDown(canvas, { clientX: 10, clientY: 20, pointerId: 1, button: 0 })
    })
    // jsdom 无布局：getBoundingClientRect 全 0，scale 退化为 1 → 点即客户端坐标
    expect(onStart).toHaveBeenCalledTimes(1)
    expect(onStart).toHaveBeenCalledWith({ x: 10, y: 20 })

    act(() => {
      fireEvent.pointerMove(document, { clientX: 40, clientY: 60, pointerId: 1 })
    })
    expect(onSigning).toHaveBeenCalledTimes(1)
    expect(onSigning).toHaveBeenLastCalledWith({ x: 40, y: 60 })

    act(() => {
      fireEvent.pointerMove(document, { clientX: 70, clientY: 90, pointerId: 1 })
    })
    expect(onSigning).toHaveBeenCalledTimes(2)
    expect(onSigning).toHaveBeenLastCalledWith({ x: 70, y: 90 })

    act(() => {
      fireEvent.pointerUp(document, { pointerId: 1 })
    })
    expect(onEnd).toHaveBeenCalledTimes(1)
  })

  it('落笔即留痕：drawStroke 单点圆点（ctx.stroke 已调用）', () => {
    const { canvas } = renderWithRef()
    act(() => {
      fireEvent.pointerDown(canvas, { clientX: 8, clientY: 8, pointerId: 1, button: 0 })
    })
    expect(ctx.stroke).toHaveBeenCalled()
    expect(ctx.moveTo).toHaveBeenCalledWith(8, 8)
  })

  it('增量段绘制：drawSmoothSegment 二次贝塞尔（中点锚点）', () => {
    const { canvas } = renderWithRef()
    act(() => {
      fireEvent.pointerDown(canvas, { clientX: 10, clientY: 20, pointerId: 1, button: 0 })
    })
    act(() => {
      fireEvent.pointerMove(document, { clientX: 40, clientY: 60, pointerId: 1 })
    })
    // 前一点作控制点、中点作锚点：(10, 20) → 中点 (25, 40)
    expect(ctx.quadraticCurveTo).toHaveBeenCalledWith(10, 20, 25, 40)
  })

  it('多笔快照：onEnd 每笔一次，isEmpty 收笔后置 false', () => {
    const onEnd = vi.fn()
    const ref: { current: LhSignatureRef | null } = { current: null }
    const { canvas } = renderWithRef({ onEnd }, ref)
    expect(ref.current?.isEmpty()).toBe(true)

    drawStroke(canvas, [
      { x: 5, y: 5 },
      { x: 50, y: 5 },
    ])
    expect(onEnd).toHaveBeenCalledTimes(1)
    expect(ref.current?.isEmpty()).toBe(false)

    drawStroke(canvas, [
      { x: 5, y: 50 },
      { x: 50, y: 50 },
    ])
    expect(onEnd).toHaveBeenCalledTimes(2)
    expect(ref.current?.isEmpty()).toBe(false)
  })

  it('空态联动：绘制后 placeholder 消失，clear / undo 到空后回来', () => {
    const ref: { current: LhSignatureRef | null } = { current: null }
    const { canvas, root } = renderWithRef({}, ref)
    drawStroke(canvas, [
      { x: 5, y: 5 },
      { x: 50, y: 5 },
    ])
    expect(root.querySelector('.lh-signature__placeholder')).toBeNull()

    act(() => {
      ref.current?.clear()
    })
    expect(root.querySelector('.lh-signature__placeholder')?.textContent).toBe('请在此处签名')

    drawStroke(canvas, [
      { x: 5, y: 5 },
      { x: 50, y: 5 },
    ])
    drawStroke(canvas, [
      { x: 5, y: 50 },
      { x: 50, y: 50 },
    ])
    act(() => {
      ref.current?.undo()
    })
    // 还剩一笔 → 仍非空态
    expect(root.querySelector('.lh-signature__placeholder')).toBeNull()
    act(() => {
      ref.current?.undo()
    })
    expect(root.querySelector('.lh-signature__placeholder')?.textContent).toBe('请在此处签名')
  })

  it('clear()：清空快照 + 清空画布 + 重绘底态', () => {
    const ref: { current: LhSignatureRef | null } = { current: null }
    const { canvas } = renderWithRef({}, ref)
    drawStroke(canvas, [
      { x: 5, y: 5 },
      { x: 50, y: 5 },
    ])
    expect(ref.current?.isEmpty()).toBe(false)

    act(() => {
      ref.current?.clear()
    })
    expect(ref.current?.isEmpty()).toBe(true)
    // 底层重绘走 redrawSnapshot（clearRect 必然调用）
    expect(ctx.clearRect).toHaveBeenCalled()
  })

  it('undo()：撤销最后一笔，快照逐笔回退', () => {
    const ref: { current: LhSignatureRef | null } = { current: null }
    const { canvas } = renderWithRef({}, ref)
    drawStroke(canvas, [
      { x: 5, y: 5 },
      { x: 50, y: 5 },
    ])
    drawStroke(canvas, [
      { x: 5, y: 50 },
      { x: 50, y: 50 },
    ])

    act(() => {
      ref.current?.undo()
    })
    expect(ref.current?.isEmpty()).toBe(false)
    act(() => {
      ref.current?.undo()
    })
    expect(ref.current?.isEmpty()).toBe(true)
    // 空快照再撤销无副作用
    act(() => {
      ref.current?.undo()
    })
    expect(ref.current?.isEmpty()).toBe(true)
  })

  it('undo 重绘：快照出栈后重绘剩余笔迹（drawStroke 起笔点）', () => {
    const ref: { current: LhSignatureRef | null } = { current: null }
    const { canvas } = renderWithRef({}, ref)
    drawStroke(canvas, [
      { x: 5, y: 5 },
      { x: 50, y: 5 },
    ])
    drawStroke(canvas, [
      { x: 5, y: 50 },
      { x: 50, y: 50 },
    ])

    ctx.moveTo.mockClear()
    act(() => {
      ref.current?.undo()
    })
    // 剩余第一笔重绘：起笔 moveTo(5, 5)（redrawSnapshot 底层无笔迹）
    expect(ctx.moveTo).toHaveBeenCalledWith(5, 5)

    ctx.moveTo.mockClear()
    act(() => {
      ref.current?.undo()
    })
    // 全部撤销后重绘无笔迹（底层重绘不产生 moveTo）
    expect(ctx.moveTo).not.toHaveBeenCalled()
  })

  it('toDataURL：透传 type / quality 到 canvas 原生参数', () => {
    const ref: { current: LhSignatureRef | null } = { current: null }
    const { canvas } = renderWithRef({}, ref)
    expect(ref.current?.toDataURL()).toBe('data:image/png;base64,MOCK')
    expect(toDataURL).toHaveBeenCalledWith(undefined, undefined)

    expect(ref.current?.toDataURL('image/jpeg', 0.8)).toBe('data:image/png;base64,MOCK')
    expect(toDataURL).toHaveBeenLastCalledWith('image/jpeg', 0.8)
    // 实例未卸载，画布节点仍在位
    expect(canvas.isConnected).toBe(true)
  })

  it('disabled：拦截落笔（无回调、无绘制、快照为空）', () => {
    const onStart = vi.fn()
    const ref: { current: LhSignatureRef | null } = { current: null }
    const { canvas, root } = renderWithRef({ disabled: true, onStart }, ref)
    expect(root).toHaveClass('lh-signature--disabled')

    act(() => {
      fireEvent.pointerDown(canvas, { clientX: 10, clientY: 10, pointerId: 1, button: 0 })
    })
    expect(onStart).not.toHaveBeenCalled()
    expect(ref.current?.isEmpty()).toBe(true)
  })

  it('guideline：挂载即绘基准虚线（setLineDash [6, 6]）', () => {
    let container: HTMLElement | undefined
    act(() => {
      container = render(<LhSignature guideline />).container
    })
    expect(ctx.setLineDash).toHaveBeenCalledWith([6, 6])

    vi.clearAllMocks()
    act(() => {
      render(<LhSignature />)
    })
    expect(ctx.setLineDash).not.toHaveBeenCalled()
    expect(container).toBeDefined()
  })

  it('backgroundColor：重绘底层填充底色矩形', () => {
    let container: HTMLElement | undefined
    act(() => {
      container = render(<LhSignature backgroundColor="#F7F8FA" />).container
    })
    expect(ctx.fillStyle).toBe('#F7F8FA')
    expect(ctx.fillRect).toHaveBeenCalled()
    expect(container).toBeDefined()
  })

  it('penColor / lineWidth 透传到绘制参数', () => {
    const { canvas } = renderWithRef({ penColor: '#E4007E', lineWidth: 6 })
    act(() => {
      fireEvent.pointerDown(canvas, { clientX: 10, clientY: 10, pointerId: 1, button: 0 })
    })
    act(() => {
      fireEvent.pointerMove(document, { clientX: 30, clientY: 30, pointerId: 1 })
    })
    expect(ctx.strokeStyle).toBe('#E4007E')
    expect(ctx.lineWidth).toBe(6)
  })

  it('eraser：根 --eraser + destination-out 合成收笔后恢复', () => {
    const ref: { current: LhSignatureRef | null } = { current: null }
    const { canvas, root } = renderWithRef({ eraser: true }, ref)
    expect(root).toHaveClass('lh-signature--eraser')

    drawStroke(canvas, [
      { x: 5, y: 5 },
      { x: 50, y: 5 },
    ])
    // 落笔圆点与增量段均包 destination-out
    expect(compositeLog).toContain('destination-out')
    // restore 栈弹出后回到 source-over（不产生新的赋值记录）
    expect(ctx.globalCompositeOperation).toBe('source-over')
    // 橡皮擦笔画也入快照（非空态）
    expect(ref.current?.isEmpty()).toBe(false)
  })

  it('pointerleave 收笔（jsdom 无指针捕获时的兜底路径）', () => {
    const onEnd = vi.fn()
    const { canvas } = renderWithRef({ onEnd })
    act(() => {
      fireEvent.pointerDown(canvas, { clientX: 10, clientY: 10, pointerId: 1, button: 0 })
    })
    act(() => {
      fireEvent.pointerLeave(canvas)
    })
    expect(onEnd).toHaveBeenCalledTimes(1)
    // 之后的 pointerup 不重复收笔
    act(() => {
      fireEvent.pointerUp(document, { pointerId: 1 })
    })
    expect(onEnd).toHaveBeenCalledTimes(1)
  })

  it('指针移出画布仍跟手：document 监听到 pointermove（slider 同款接线）', () => {
    const onSigning = vi.fn()
    const { canvas } = renderWithRef({ onSigning })
    act(() => {
      fireEvent.pointerDown(canvas, { clientX: 10, clientY: 10, pointerId: 1, button: 0 })
    })
    // 事件派发在 document 上（非 canvas），监听器直接落在 document
    act(() => {
      fireEvent.pointerMove(document, { clientX: 60, clientY: 10, pointerId: 1 })
    })
    expect(onSigning).toHaveBeenLastCalledWith({ x: 60, y: 10 })
  })

  it('aria：label prop 覆盖兜底名称', () => {
    let container: HTMLElement | undefined
    act(() => {
      container = render(<LhSignature label="手写签名" />).container
    })
    expect(container?.firstElementChild?.getAttribute('aria-label')).toBe('手写签名')
  })

  it('sx 透传为根内联样式', () => {
    let container: HTMLElement | undefined
    act(() => {
      container = render(<LhSignature sx={{ mt: '8px' }} />).container
    })
    expect((container?.firstElementChild as HTMLElement)?.style.marginTop).toBe('8px')
  })

  it('幂等：同 props rerender 不触发重绘（clearRect 次数不变）', () => {
    const { rerender } = renderWithRef()
    const before = ctx.clearRect.mock.calls.length
    act(() => {
      rerender(<LhSignature />)
    })
    expect(ctx.clearRect.mock.calls.length).toBe(before)
  })

  it('height 变化：重设画布物理像素并重绘', () => {
    const { canvas, rerender } = renderWithRef({ height: 120 })
    expect(canvas.getAttribute('height')).toBe('120')
    act(() => {
      rerender(<LhSignature height={180} />)
    })
    expect(canvas.getAttribute('height')).toBe('180')
  })
})
