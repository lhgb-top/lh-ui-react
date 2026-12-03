/**
 * ColorPicker 胶水层：share/core/color-picker 纯函数（hex/hsv 转换、解析、格式化）
 *
 * 对应 plus 的 packages/components/color-picker/src/index.vue 的 <script setup> 部分。
 * 面板内部以 HSV 驱动；拖拽 / 键盘更新统一走「算出 next → 落 ref → setState → 上抛」，
 * 避免 document 监听器闭包读到 stale state（StrictMode 纪律：副作用只在事件与 effect 内）。
 */
import { useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import type { KeyboardEvent as ReactKeyboardEvent, MouseEvent as ReactMouseEvent } from 'react'
import {
  clampColorAlpha,
  clampColorHue,
  formatColor,
  getColorPickerClassNames,
  hsvToRgb,
  isValidColorFormat,
  parseColorString,
  rgbToHsv,
} from '@lh-ui/share/core/color-picker'
import type { LhColorHsv } from '@lh-ui/share/core/color-picker'
import { isEscapeKey, sxToStyle } from '@lh-ui/share/core/shared'
import { useControlled } from '../../hooks'
import { useLhLocale } from '../../locale'
import { LhFormItemContext } from '../form/context'
import type { LhColorPickerProps } from './types'

/** 拖拽通道（饱和度板 / 色相滑杆 / 透明度滑杆） */
type DragChannel = 'saturation' | 'hue' | 'alpha' | null

export function useLhColorPicker(props: LhColorPickerProps) {
  const {
    value,
    defaultValue,
    onChange,
    onClear,
    format: formatProp = 'hex',
    showAlpha = false,
    disabled = false,
    ariaLabel,
    sx,
  } = props

  const { t } = useLhLocale()
  const formItem = useContext(LhFormItemContext)

  const [isOpen, setIsOpen] = useState(false)
  const [hsv, setHsvState] = useState<LhColorHsv>({ h: 0, s: 1, v: 1, a: 1 })
  const [inputValue, setInputValue] = useState('')

  // document 监听器闭包的稳定色源（StrictMode：只在事件处理器与 effect 内写入）
  const hsvRef = useRef<LhColorHsv>(hsv)

  const [currentColor, setCurrentColor] = useControlled<string>({
    value,
    defaultValue,
    onChange,
  })

  const format = isValidColorFormat(formatProp) ? formatProp : 'hex'

  const sxStyle = useMemo(() => sxToStyle(sx ?? {}), [sx])

  const ariaLabelText = ariaLabel ?? t('colorPicker.label', '颜色选择器')
  const ariaInvalid = formItem.errorMessage ? true : undefined

  /** 当前生效颜色（value 解析失败则为空） */
  const currentRgb = useMemo(() => parseColorString(currentColor), [currentColor])

  const displayValue = useMemo(
    () => (currentRgb ? formatColor(currentRgb, format) : ''),
    [currentRgb, format],
  )

  const triggerClasses = useMemo(
    () =>
      [
        ...getColorPickerClassNames({ size: props.size, disabled, open: isOpen }),
        !displayValue && 'lh-color-picker--empty',
      ]
        .filter(Boolean)
        .join(' '),
    [props.size, disabled, isOpen, displayValue],
  )

  /** 饱和度板背景：当前色相的纯色（白黑混合由样式层的叠加渐变承接） */
  const saturationStyle = useMemo(
    () => ({ backgroundColor: `hsl(${hsv.h}, 100%, 50%)` }),
    [hsv.h],
  )

  const saturationPointerStyle = useMemo(
    () => ({ left: `${hsv.s * 100}%`, top: `${(1 - hsv.v) * 100}%` }),
    [hsv.s, hsv.v],
  )

  /** modelValue / format 变化时同步面板内部状态（打开时也会先走一遍） */
  const syncFromModel = useCallback(() => {
    const rgb = parseColorString(currentColor)
    if (rgb) {
      const next = rgbToHsv(rgb)
      hsvRef.current = next
      setHsvState(next)
      setInputValue(formatColor(rgb, format))
    } else {
      setInputValue('')
    }
  }, [currentColor, format])

  useEffect(() => {
    syncFromModel()
  }, [syncFromModel])

  /** 统一上抛：算出 next → 落 ref → setState → format 后交给 useControlled（含 onChange） */
  const applyHsv = useCallback(
    (next: LhColorHsv) => {
      hsvRef.current = next
      setHsvState(next)
      setCurrentColor(formatColor(hsvToRgb(next), format))
    },
    [format, setCurrentColor],
  )

  const open = useCallback(() => {
    if (disabled || isOpen) return
    syncFromModel()
    setIsOpen(true)
  }, [disabled, isOpen, syncFromModel])

  const close = useCallback(() => setIsOpen(false), [])

  const toggle = useCallback(() => {
    if (isOpen) close()
    else open()
  }, [isOpen, open, close])

  const clear = useCallback(() => {
    setCurrentColor('')
    onClear?.()
    setIsOpen(false)
  }, [setCurrentColor, onClear])

  const selectPredefine = useCallback(
    (color: string) => {
      setCurrentColor(color)
    },
    [setCurrentColor],
  )

  const commitInput = useCallback(() => {
    const rgb = parseColorString(inputValue)
    if (rgb) setCurrentColor(formatColor(rgb, format))
    else setInputValue(displayValue)
  }, [inputValue, format, setCurrentColor, displayValue])

  // ── 拖拽（饱和度板 / 色相 / 透明度）──────────────────────────────
  const draggingRef = useRef<DragChannel>(null)
  const saturationRef = useRef<HTMLDivElement | null>(null)
  const hueRef = useRef<HTMLDivElement | null>(null)
  const alphaRef = useRef<HTMLDivElement | null>(null)

  const updateSaturationFromEvent = useCallback(
    (event: MouseEvent) => {
      const el = saturationRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const x = Math.min(Math.max(event.clientX - rect.left, 0), rect.width)
      const y = Math.min(Math.max(event.clientY - rect.top, 0), rect.height)
      applyHsv({
        ...hsvRef.current,
        s: Math.round((x / rect.width) * 100) / 100,
        v: Math.round((1 - y / rect.height) * 100) / 100,
      })
    },
    [applyHsv],
  )

  const updateHueFromEvent = useCallback(
    (event: MouseEvent) => {
      const el = hueRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const x = Math.min(Math.max(event.clientX - rect.left, 0), rect.width)
      applyHsv({ ...hsvRef.current, h: clampColorHue(Math.round((x / rect.width) * 360)) })
    },
    [applyHsv],
  )

  const updateAlphaFromEvent = useCallback(
    (event: MouseEvent) => {
      const el = alphaRef.current
      if (!el) return
      const rect = el.getBoundingClientRect()
      const x = Math.min(Math.max(event.clientX - rect.left, 0), rect.width)
      applyHsv({
        ...hsvRef.current,
        a: clampColorAlpha(Math.round((x / rect.width) * 100) / 100),
      })
    },
    [applyHsv],
  )

  const onDragMove = useCallback(
    (event: MouseEvent) => {
      if (draggingRef.current === 'saturation') updateSaturationFromEvent(event)
      else if (draggingRef.current === 'hue') updateHueFromEvent(event)
      else if (draggingRef.current === 'alpha') updateAlphaFromEvent(event)
    },
    [updateSaturationFromEvent, updateHueFromEvent, updateAlphaFromEvent],
  )

  const onDragEnd = useCallback(() => {
    draggingRef.current = null
    document.removeEventListener('mousemove', onDragMove)
    document.removeEventListener('mouseup', onDragEnd)
  }, [onDragMove])

  const startDrag = useCallback(
    (channel: Exclude<DragChannel, null>, event: ReactMouseEvent) => {
      if (disabled) return
      draggingRef.current = channel
      if (channel === 'saturation') updateSaturationFromEvent(event.nativeEvent)
      else if (channel === 'hue') updateHueFromEvent(event.nativeEvent)
      else if (channel === 'alpha') updateAlphaFromEvent(event.nativeEvent)
      document.addEventListener('mousemove', onDragMove)
      document.addEventListener('mouseup', onDragEnd)
    },
    [disabled, updateSaturationFromEvent, updateHueFromEvent, updateAlphaFromEvent, onDragMove, onDragEnd],
  )

  // 卸载兜底：拖拽中途卸载（或 StrictMode 重复挂载）时摘掉 document 监听
  useEffect(() => {
    return () => {
      document.removeEventListener('mousemove', onDragMove)
      document.removeEventListener('mouseup', onDragEnd)
    }
  }, [onDragMove, onDragEnd])

  // ── 键盘（滑杆方向键，APG slider pattern）────────────────────────
  const handleHueKeydown = useCallback(
    (event: ReactKeyboardEvent) => {
      const step = event.shiftKey ? 10 : 1
      if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
        event.preventDefault()
        applyHsv({ ...hsvRef.current, h: clampColorHue(hsvRef.current.h + step) })
      } else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
        event.preventDefault()
        applyHsv({ ...hsvRef.current, h: clampColorHue(hsvRef.current.h - step) })
      }
    },
    [applyHsv],
  )

  const handleAlphaKeydown = useCallback(
    (event: ReactKeyboardEvent) => {
      const step = event.shiftKey ? 0.1 : 0.01
      if (event.key === 'ArrowRight' || event.key === 'ArrowUp') {
        event.preventDefault()
        applyHsv({ ...hsvRef.current, a: clampColorAlpha(hsvRef.current.a + step) })
      } else if (event.key === 'ArrowLeft' || event.key === 'ArrowDown') {
        event.preventDefault()
        applyHsv({ ...hsvRef.current, a: clampColorAlpha(hsvRef.current.a - step) })
      }
    },
    [applyHsv],
  )

  const handleTriggerKeydown = useCallback(
    (event: ReactKeyboardEvent) => {
      if (disabled) return
      if (event.key === 'Enter' || event.key === ' ') {
        event.preventDefault()
        toggle()
      } else if (isEscapeKey(event.nativeEvent)) {
        close()
      }
    },
    [disabled, toggle, close],
  )

  return {
    isOpen,
    hsv,
    inputValue,
    setInputValue,
    format,
    showAlpha,
    disabled,
    sxStyle,
    ariaLabelText,
    ariaInvalid,
    displayValue,
    triggerClasses,
    saturationStyle,
    saturationPointerStyle,
    saturationRef,
    hueRef,
    alphaRef,
    labels: {
      clear: t('ariaLabels.clear', '清除'),
      // 颜色语义走 colorPicker.* 专属键（plus 用 ariaLabels.saturation 兜「颜色值」
      // 属键位误用，解析出「饱和度」，此处用正确键并在回归时对齐 plus）
      hue: t('colorPicker.hue', '色相'),
      alpha: t('colorPicker.alpha', '透明度'),
      valueInput: t('colorPicker.inputLabel', '颜色值'),
    },
    open,
    close,
    toggle,
    clear,
    selectPredefine,
    commitInput,
    startDrag,
    handleHueKeydown,
    handleAlphaKeydown,
    handleTriggerKeydown,
  }
}
