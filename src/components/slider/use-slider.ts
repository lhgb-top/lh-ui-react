/**
 * Slider 胶水层：share/core/slider 纯函数 + shared 键盘导航纯函数组合
 *
 * 对应 plus 的 packages/components/slider/src/index.vue 的 <script setup> 部分。
 *
 * 计算规则与 plus 一致：内部恒为二元组（标量 modelValue 归一化为 [v, v]）；
 * 拖拽按指针位置取最近 step 刻度；range 模式拖拽越过另一端时交换两端，
 * 键盘不越过另一端（焦点所在 thumb 与被修改的值始终一致）。
 *
 * React 形态差异（Vue 版通过 ref 直接改 localValue）：
 * - 受控 / 非受控统一走 useControlled；
 * - 拖拽中的临时值放 dragging 状态：受控模式下 props.value 未回流时滑块
 *   仍跟随指针（对应 plus 拖拽中跳过 watch 的行为），指针抬起才提交 onChange。
 */
import { useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import type { CSSProperties, KeyboardEvent, PointerEvent } from 'react'
import {
  buildMarksList,
  clampValue,
  getSliderClassNames,
  getSliderThumbAria,
  getPositionFromValue,
  getValueFromPosition,
} from '@lh-ui/share/core/slider'
import { getNextRangeValue, sxToStyle } from '@lh-ui/share/core/shared'
import { useControlled } from '../../hooks'
import { useLhLocale } from '../../locale'
import { LhFormItemContext } from '../form/context'
import type { LhSliderProps, LhSliderValue } from './types'

/** 拖拽上下文：正在拖动的 thumb 序号 + 本次拖拽的实时值（渲染与提交共用） */
interface LhDragContext {
  index: 0 | 1
  pair: [number, number]
}

/**
 * 把外部值归一化为内部二元组（plus 的 localValue 语义）：
 * 标量 → [v, v]；缺省时 range 为 [min, 中点]、单滑块为 [min, min]；两端钳到值域。
 */
function toPair(
  value: LhSliderValue | null | undefined,
  range: boolean,
  min: number,
  max: number,
): [number, number] {
  if (value === null || value === undefined) {
    return range ? [min, (min + max) / 2] : [min, min]
  }
  const pair = Array.isArray(value) ? value : [value, value]
  return [clampValue(pair[0], min, max), clampValue(pair[1], min, max)]
}

/**
 * 拖拽时由本端新刻度推出下一对值（与 plus 的 onDragMove 逐分支一致）：
 * - 越过另一端 → 交换两端（后续移动以交换后的对为基准继续）
 * - 未越界 → 只改本端；单滑块两槽同步，避免 barStyle / aria 读到陈旧槽位
 */
function nextDragPair(
  index: 0 | 1,
  snapped: number,
  base: [number, number],
  range: boolean,
): [number, number] {
  const crossed =
    range && ((index === 0 && snapped > base[1]) || (index === 1 && snapped < base[0]))
  if (crossed) return [base[1], base[0]]
  if (index === 0) return range ? [snapped, base[1]] : [snapped, snapped]
  return [base[0], snapped]
}

export function useLhSlider(props: LhSliderProps) {
  const {
    value,
    defaultValue,
    min = 0,
    max = 100,
    step = 1,
    disabled = false,
    range = false,
    showInput = false,
    size = 'medium',
    marks,
    onChange,
  } = props

  const formItem = useContext(LhFormItemContext)
  const { t } = useLhLocale()
  const trackRef = useRef<HTMLDivElement | null>(null)

  const [rawValue, setRawValue] = useControlled<LhSliderValue>({
    value,
    defaultValue: defaultValue ?? (range ? [min, (min + max) / 2] : min),
    onChange,
  })

  /** 拖拽上下文：非空表示正在拖拽（渲染取其 pair，提交在指针抬起时发生） */
  const [dragging, setDragging] = useState<LhDragContext | null>(null)
  // 事件闭包里读最新拖拽态的镜像（document 监听器只随「开始/结束」挂卸，
  // 不能按 render 重建，靠 ref 拿当次值）
  const draggingRef = useRef<LhDragContext | null>(null)
  useEffect(() => {
    draggingRef.current = dragging
  }, [dragging])

  /** 当前渲染值：拖拽中用拖拽实时值，否则用受控 / 非受控值 */
  const pair = toPair(dragging ? dragging.pair : rawValue, range, min, max)

  // ——— 派生展示（全部委托 core 纯函数） ——————————————————————————————

  const wrapperClasses = useMemo(
    () =>
      getSliderClassNames({
        value: pair,
        min,
        max,
        step,
        disabled,
        range,
        showInput,
        size,
        marks,
      }).join(' '),
    [pair, min, max, step, disabled, range, showInput, size, marks],
  )

  const sxStyle = useMemo(() => sxToStyle(props.sx ?? {}), [props.sx])

  const marksList = useMemo(() => buildMarksList(marks), [marks])

  /** showInput 文本：range 输出 `[a, b]`，单滑块输出标量字符串（与 plus 一致） */
  const displayValue = useMemo(
    () => (range ? `[${pair[0]}, ${pair[1]}]` : String(pair[0])),
    [range, pair],
  )

  /** 已填进度条：单滑块从轨道起点填到 thumb；range 填两端之间（与 plus 的 barStyle 一致） */
  const barStyle = useMemo<CSSProperties>(() => {
    if (!range) {
      const pct = getPositionFromValue(pair[0], min, max) * 100
      return { left: '0%', width: `${pct}%` }
    }
    const left = getPositionFromValue(Math.min(pair[0], pair[1]), min, max) * 100
    const right = 100 - getPositionFromValue(Math.max(pair[0], pair[1]), min, max) * 100
    return { left: `${left}%`, width: `${100 - left - right}%` }
  }, [range, pair, min, max])

  /** 第 index 个 thumb 的水平定位 */
  const buttonStyleOf = useCallback(
    (index: 0 | 1): CSSProperties => ({
      left: `${getPositionFromValue(pair[index], min, max) * 100}%`,
    }),
    [pair, min, max],
  )

  /** 刻度标记的水平定位 */
  const markPositionOf = useCallback(
    (markValue: number) => `${getPositionFromValue(markValue, min, max) * 100}%`,
    [min, max],
  )

  /**
   * thumb 的无障碍属性包：role="slider" + valuemin/max/now + valuetext（core 纯函数产出）。
   * orientation 在 JSX 上补 aria-orientation="horizontal"（与 plus 模板一致）。
   */
  const thumbAriaOf = useCallback(
    (index: 0 | 1) =>
      // core 返回宽泛的 LhAriaAttrs；键位固定，断言收紧供 JSX 使用（同 pagination 模式）
      getSliderThumbAria({
        value: pair[index],
        min,
        max,
        disabled,
        ariaValueText: String(pair[index]),
      }) as {
        role: 'slider'
        'aria-valuenow': number
        'aria-valuemin': number
        'aria-valuemax': number
        'aria-valuetext': string
        'aria-disabled'?: boolean
      },
    [pair, min, max, disabled],
  )

  /** thumb 的可达名称：range 区分起始 / 结束两端（文案来自 share 语言包） */
  const thumbLabelOf = useCallback(
    (index: 0 | 1) => {
      if (range) {
        return index === 0
          ? t('slider.thumbStart', '起始滑块')
          : t('slider.thumbEnd', '结束滑块')
      }
      return t('slider.thumb', '滑块')
    },
    [range, t],
  )

  // ——— 值提交（键盘每键 / 拖拽抬起） ——————————————————————————————————

  const commitPair = useCallback(
    (nextPair: [number, number]) => {
      setRawValue(range ? nextPair : nextPair[0])
    },
    [range, setRawValue],
  )

  /**
   * thumb 的键盘导航（WAI-ARIA slider 模式，逐键对齐 plus 的 onButtonKeydown）：
   * 方向键按 step 增减、PageUp/Down 大步进、Home/End 直达极值（shared 的
   * getNextRangeValue 翻译按键）；range 模式把本端钳在其活动范围内，不越过另一端。
   */
  const handleThumbKeydown = useCallback(
    (event: KeyboardEvent<HTMLDivElement>, index: 0 | 1) => {
      if (disabled) return
      const current = pair[index]
      const next = getNextRangeValue(current, event.key, { min, max, step })
      // 非导航键（Tab 等）原样返回，不拦截默认行为
      if (next === current) return

      event.preventDefault()

      const nextPair: [number, number] = [pair[0], pair[1]]
      if (range) {
        nextPair[index] =
          index === 0 ? clampValue(next, min, pair[1]) : clampValue(next, pair[0], max)
      } else {
        nextPair[index] = next
        nextPair[1] = next
      }
      commitPair(nextPair)
    },
    [disabled, pair, min, max, step, range, commitPair],
  )

  // ——— Pointer Events 拖拽 ————————————————————————————————————————

  /** 指针按下 thumb：记录拖拽上下文（监听器由下方 effect 统一挂载与清理） */
  const startDrag = useCallback(
    (event: PointerEvent<HTMLDivElement>, index: 0 | 1) => {
      if (disabled) return
      event.preventDefault()
      setDragging({ index, pair: [pair[0], pair[1]] })
    },
    [disabled, pair],
  )

  // 依赖只取「是否在拖拽」布尔值：监听器随拖拽开始 / 结束挂卸，
  // 拖拽中的 setDragging 重渲染不重建监听（最新值经 draggingRef 读取）
  const isDragging = dragging !== null
  useEffect(() => {
    if (!isDragging) return

    // DOM PointerEvent 只需 clientX 一个字段；用结构化最小类型入参，
    // 顺带避开 React 的 PointerEvent 类型名遮蔽（原生监听器非合成事件）
    const onMove = (event: { clientX: number }) => {
      const ctx = draggingRef.current
      const track = trackRef.current
      if (!ctx || !track) return
      const rect = track.getBoundingClientRect()
      // 宽度为 0（隐藏 / jsdom 未布局）时不取刻度，避免 NaN 污染值
      if (rect.width <= 0) return
      const ratio = clampValue((event.clientX - rect.left) / rect.width, 0, 1)
      const snapped = getValueFromPosition(ratio, min, max, step)
      setDragging({ index: ctx.index, pair: nextDragPair(ctx.index, snapped, ctx.pair, range) })
    }

    const onEnd = () => {
      const ctx = draggingRef.current
      setDragging(null)
      if (ctx) commitPair(ctx.pair)
    }

    document.addEventListener('pointermove', onMove)
    document.addEventListener('pointerup', onEnd)
    document.addEventListener('pointercancel', onEnd)
    return () => {
      document.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerup', onEnd)
      document.removeEventListener('pointercancel', onEnd)
    }
  }, [isDragging, min, max, step, range, commitPair])

  /** 表单上下文校验态（与 plus 的 aria-invalid 同源：form item 有错误即输出） */
  const ariaInvalid = formItem.errorMessage ? true : undefined

  return {
    pair,
    wrapperClasses,
    sxStyle,
    marksList,
    displayValue,
    barStyle,
    buttonStyleOf,
    markPositionOf,
    thumbAriaOf,
    thumbLabelOf,
    handleThumbKeydown,
    startDrag,
    trackRef,
    ariaInvalid,
  }
}
