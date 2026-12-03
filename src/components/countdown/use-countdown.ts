/**
 * Countdown 胶水层：share/core/countdown 纯函数 + 墙钟差值驱动
 *
 * 对应 plus 的 packages/components/countdown/src/index.vue 的 <script setup> 部分。
 * 【StrictMode 纪律】ticker（setInterval）id 挂 ref、effect 内建立 / cleanup 完整
 * 摘除；startedRef 幂等挡双调；endAt / pausedRemaining 挂 ref（事件处理器可变态）。
 */
import { useCallback, useEffect, useMemo, useRef } from 'react'
import {
  computeRemaining,
  formatCountdown,
  getCountdownAria,
  getCountdownClassNames,
  parseCountdownFormat,
} from '@lh-ui/share/core/countdown'
import { sxToStyle } from '@lh-ui/share/core/shared'
import { useControlled } from '../../hooks'
import type { LhCountdownProps } from './types'

const TOKENS = new Set(['DD', 'HH', 'mm', 'ss', 'S'])

export function isCountdownToken(seg: string): boolean {
  return TOKENS.has(seg)
}

export function useLhCountdown(props: LhCountdownProps) {
  const {
    value,
    time,
    format = 'HH:mm:ss',
    autoStart = true,
    millisecond = false,
    disabled = false,
    ariaLabel,
    sx,
    onFinish,
  } = props

  const isControlled = value !== undefined

  /** 显示值（受控直显 value；非受控由 ticker 推进 + useControlled 上抛 onChange） */
  const [remaining, setRemaining] = useControlled<number>({
    value,
    defaultValue: time ?? 0,
    onChange: props.onChange,
  })

  const segments = useMemo(() => parseCountdownFormat(format), [format])

  const countdownClasses = useMemo(
    () => getCountdownClassNames({ disabled }).join(' '),
    [disabled],
  )

  const sxStyle = useMemo(() => sxToStyle(sx ?? {}), [sx])

  const formatted = useMemo(() => formatCountdown(remaining ?? 0, format), [remaining, format])

  const values = useMemo(() => {
    // 各令牌取本位值：与 core formatCountdown 的口径完全一致
    // （无 DD 时 HH 承载总小时数可超 24；S 毫秒三位补零）
    const clamped = Number.isFinite(remaining) && remaining > 0 ? Math.floor(remaining) : 0
    const hasDays = format.includes('DD')
    const pad = (n: number, width = 2) => String(n).padStart(width, '0')
    return {
      DD: pad(Math.floor(clamped / 86_400_000)),
      HH: pad(hasDays ? Math.floor(clamped / 3_600_000) % 24 : Math.floor(clamped / 3_600_000)),
      mm: pad(Math.floor(clamped / 60_000) % 60),
      ss: pad(Math.floor(clamped / 1_000) % 60),
      S: pad(clamped % 1000, 3),
    }
  }, [remaining, format])

  const countdownAria = useMemo(
    () => getCountdownAria({ label: ariaLabel, formatted }),
    [ariaLabel, formatted],
  )

  // ── 非受控驱动（墙钟差值） ─────────────────────────────────────────
  const endAtRef = useRef(0)
  const pausedRemainingRef = useRef(0)
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const clearTicker = useCallback(() => {
    if (intervalRef.current !== null) {
      clearInterval(intervalRef.current)
      intervalRef.current = null
    }
  }, [])

  const step = useCallback(() => {
    const next = computeRemaining(endAtRef.current, Date.now())
    setRemaining(next)
    if (next <= 0) {
      clearTicker()
      onFinish?.()
    }
  }, [setRemaining, onFinish, clearTicker])

  const start = useCallback(() => {
    if (isControlled || disabled) return
    clearTicker()
    const base = pausedRemainingRef.current > 0 ? pausedRemainingRef.current : (time ?? 0)
    endAtRef.current = Date.now() + base
    pausedRemainingRef.current = 0
    intervalRef.current = setInterval(step, millisecond ? 16 : 250)
    step()
  }, [isControlled, disabled, time, millisecond, step, clearTicker])

  const pause = useCallback(() => {
    if (isControlled) return
    pausedRemainingRef.current = Math.max(0, endAtRef.current - Date.now())
    clearTicker()
  }, [isControlled, clearTicker])

  const reset = useCallback(() => {
    if (isControlled) return
    clearTicker()
    pausedRemainingRef.current = 0
    setRemaining(time ?? 0)
    if (autoStart) start()
  }, [isControlled, time, autoStart, setRemaining, clearTicker, start])

  // 非受控 + autoStart：挂载即走（StrictMode 双调由挂载 effect 的 cleanup 完整摘除兜底）
  useEffect(() => {
    if (!isControlled && autoStart && !disabled) start()
    return () => {
      clearTicker()
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return {
    segments,
    isToken: isCountdownToken,
    values,
    sxStyle,
    countdownClasses,
    countdownAria,
    remaining: remaining ?? 0,
    start,
    pause,
    reset,
  }
}
