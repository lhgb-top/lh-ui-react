/**
 * Search 胶水层：share/core/search 纯函数组合
 *
 * 对应 plus 的 packages/components/search/src/index.vue 的 <script setup> 部分。
 * 【StrictMode 纪律】防抖器挂 ref（实例跨 render 复用、卸载时 cancel）；
 * modelValue 外部变化经 effect 同步本地镜像；onChange 走防抖合并（窗口内
 * 多次输入只回写最后一次），失焦 / 提交时 flush 立即吐出待发值。
 */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  clampSearchValue,
  createSearchThrottle,
  getSearchAria,
  getSearchClassNames,
  isSearchSubmitKey,
  shouldShowSearchCancel,
  shouldShowSearchClear,
} from '@lh-ui/share/core/search'
import { sxToStyle } from '@lh-ui/share/core/shared'
import type { LhSearchProps } from './types'

export function useLhSearch(props: LhSearchProps) {
  const {
    modelValue,
    placeholder = '',
    shape = 'round',
    clearable = true,
    disabled = false,
    readonly = false,
    maxLength,
    cancelText,
    ariaLabel,
    sx,
    onChange,
    onSearch,
    onCancel,
    onClear,
    onFocus,
    onBlur,
  } = props

  const inputRef = useRef<HTMLInputElement | null>(null)
  const [focused, setFocused] = useState(false)

  /** 本地值镜像：立即响应 DOM 输入；外部 modelValue 变化时同步（仅在外部真变时） */
  const [innerValue, setInnerValue] = useState(modelValue ?? '')
  const innerRef = useRef(innerValue)
  innerRef.current = innerValue

  useEffect(() => {
    const next = modelValue ?? ''
    if (next !== innerRef.current) setInnerValue(next)
  }, [modelValue])

  /** 防抖器挂 ref：StrictMode 双跑下实例复用，commit 时同步镜像最新回调 */
  const onChangeRef = useRef(onChange)
  onChangeRef.current = onChange
  const throttleRef = useRef<ReturnType<typeof createSearchThrottle> | null>(null)
  if (throttleRef.current === null) {
    throttleRef.current = createSearchThrottle((value: string) => {
      onChangeRef.current?.(value)
    })
  }

  useEffect(() => {
    const throttle = throttleRef.current
    return () => {
      throttle?.cancel()
    }
  }, [])

  const searchClasses = useMemo(
    () =>
      getSearchClassNames({ shape, focused, disabled, readonly }).join(' '),
    [shape, focused, disabled, readonly],
  )

  const sxStyle = useMemo(() => sxToStyle(sx ?? {}), [sx])

  const searchAria = useMemo(
    () => getSearchAria({ label: ariaLabel, value: innerValue, placeholder }),
    [ariaLabel, innerValue, placeholder],
  )

  const showClear = useMemo(
    () => shouldShowSearchClear({ value: innerValue, clearable, disabled, readonly }),
    [innerValue, clearable, disabled, readonly],
  )

  const showCancel = useMemo(() => shouldShowSearchCancel(cancelText), [cancelText])

  const onInput = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const next = clampSearchValue(event.target.value, maxLength)
      setInnerValue(next)
      throttleRef.current?.push(next)
    },
    [maxLength],
  )

  const onKeydown = useCallback(
    (event: React.KeyboardEvent<HTMLInputElement>) => {
      // IME 组合态不提交（synthetic 类型无该字段，读 nativeEvent）
      if (event.nativeEvent?.isComposing) return
      if (isSearchSubmitKey(event.key)) {
        event.preventDefault()
        throttleRef.current?.flush()
        onSearch?.(innerRef.current)
      }
    },
    [onSearch],
  )

  const handleFocus = useCallback(() => {
    setFocused(true)
    onFocus?.()
  }, [onFocus])

  const handleBlur = useCallback(() => {
    setFocused(false)
    throttleRef.current?.flush()
    onBlur?.()
  }, [onBlur])

  const handleClear = useCallback(() => {
    throttleRef.current?.cancel()
    setInnerValue('')
    onChangeRef.current?.('')
    onClear?.()
    inputRef.current?.focus()
  }, [onClear])

  const handleCancel = useCallback(() => {
    onCancel?.()
  }, [onCancel])

  return {
    inputRef,
    innerValue,
    searchClasses,
    sxStyle,
    searchAria,
    showClear,
    showCancel,
    onInput,
    onKeydown,
    handleFocus,
    handleBlur,
    handleClear,
    handleCancel,
  }
}
