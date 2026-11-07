/**
 * InputNumber 胶水层：share/core/input-number 纯函数组合
 *
 * 对应 plus 的 packages/components/input-number/src/index.vue 的 <script setup> 部分。
 * 计算规则与 plus 一致：stepStrictly 时 min 收敛到 step 网格（clamp 到 [0, step*1000]）、
 * max 不小于 min、step 取绝对值；步进与输入提交统一走 core 纯函数
 * （incrementValue / decrementValue / clampValue / safePrecision）做精度与范围钳制。
 *
 * 与 plus 的语义差异（React 受控输入需要）：编辑中先落「草稿」内部态，失焦 / 回车时
 * 一次性提交——等价 plus 原生 change 事件只在提交时机触发的语义；方向键步进始终
 * 基于已提交值（与 plus 的 keydown.up/down 直接走 modelValue 一致）。
 */
import { useCallback, useContext, useMemo, useState } from 'react'
import type { ChangeEvent, FocusEvent, KeyboardEvent } from 'react'
import {
  clampValue,
  decrementValue,
  getInputNumberAria,
  incrementValue,
  shouldDisableDecrement,
  shouldDisableIncrement,
} from '@lh-ui/share/core/input-number'
import type { LhInputNumberState } from '@lh-ui/share/core/input-number'
import { safePrecision, sxToStyle } from '@lh-ui/share/core/shared'
import { useControlled } from '../../hooks'
import { LhFormItemContext } from '../form/context'
import type { LhInputNumberProps } from './types'

export function useLhInputNumber(props: LhInputNumberProps) {
  const {
    min = -Infinity,
    max = Infinity,
    step = 1,
    stepStrictly = false,
    precision,
    disabled = false,
    size = 'medium',
    controls = true,
    placeholder = '',
    value,
    defaultValue,
    onChange,
  } = props

  const formItem = useContext(LhFormItemContext)
  const ariaInvalid = formItem.errorMessage ? true : undefined

  const [currentValue, setCurrentValue] = useControlled<number | null>({
    value,
    defaultValue: defaultValue ?? null,
    onChange,
  })

  // ── 归一化参数（与 plus 的 computed state 一一对应） ────────────────────
  const state = useMemo<LhInputNumberState>(
    () => ({
      value: currentValue,
      min: stepStrictly ? clampValue(min, 0, step * 1000) : min,
      max: Math.max(min, max),
      step: Math.abs(step),
      disabled,
      size,
      controls,
      precision,
      placeholder,
    }),
    [currentValue, stepStrictly, min, max, step, disabled, size, controls, precision, placeholder],
  )

  /** 编辑草稿：输入期间暂存原文，提交后清空（null 表示不在编辑态） */
  const [draft, setDraft] = useState<string | null>(null)

  /** 输入框显示值：编辑中显示草稿原文，否则显示已提交值 */
  const displayValue = draft ?? (currentValue !== null ? String(currentValue) : '')

  const sxStyle = useMemo(() => sxToStyle(props.sx ?? {}), [props.sx])

  const wrapperClasses = [
    'lh-input-number',
    `lh-input-number--${state.size}`,
    disabled && 'lh-input-number--disabled',
  ]
    .filter(Boolean)
    .join(' ')

  const isDecreaseDisabled = shouldDisableDecrement(state)
  const isIncreaseDisabled = shouldDisableIncrement(state)

  /** 无障碍属性包：role="spinbutton" + 值域语义（core 纯函数产出，plus 暂未接） */
  const ariaAttrs = getInputNumberAria({
    value: currentValue,
    min: state.min,
    max: state.max,
    step: state.step,
    disabled,
  })

  /** 步进：±step 后按 precision 与 [min, max] 钳制（core 纯函数），并丢弃未提交草稿 */
  const changeBy = useCallback(
    (direction: 1 | -1) => {
      const next =
        direction === 1
          ? incrementValue(currentValue, step, state.min, state.max, precision)
          : decrementValue(currentValue, step, state.min, state.max, precision)
      setDraft(null)
      setCurrentValue(next)
    },
    [currentValue, step, state.min, state.max, precision, setCurrentValue],
  )

  const handleIncrement = useCallback(() => {
    if (isIncreaseDisabled || disabled) return
    changeBy(1)
  }, [isIncreaseDisabled, disabled, changeBy])

  const handleDecrement = useCallback(() => {
    if (isDecreaseDisabled || disabled) return
    changeBy(-1)
  }, [isDecreaseDisabled, disabled, changeBy])

  /** 提交草稿：空串清空为 null；非法数字不提交（显示回退已提交值）；
      合法值依次过 precision → min/max 钳制 → stepStrictly 四舍五入吸附（与 plus 一致） */
  const commitDraft = useCallback(
    (raw: string) => {
      setDraft(null)
      const text = raw.trim()
      if (text === '') {
        setCurrentValue(null)
        return
      }
      let num = Number(text)
      if (Number.isNaN(num)) return
      if (precision !== undefined) {
        num = Number(num.toFixed(safePrecision(precision)))
      }
      num = clampValue(num, state.min, state.max)
      if (stepStrictly) {
        const mod = (num - state.min) % step
        if (mod !== 0) {
          num += mod >= step / 2 ? step - mod : -mod
          num = clampValue(num, state.min, state.max)
        }
      }
      setCurrentValue(num)
    },
    [precision, state.min, state.max, step, stepStrictly, setCurrentValue],
  )

  /** 输入中：仅同步草稿不提交（对应 plus 的 :value 单向绑定） */
  const handleDraftChange = useCallback((e: ChangeEvent<HTMLInputElement>) => {
    setDraft(e.target.value)
  }, [])

  /** 失焦提交（等价 plus 原生 input change 事件的提交时机） */
  const handleBlur = useCallback(
    (e: FocusEvent<HTMLInputElement>) => {
      commitDraft(e.currentTarget.value)
    },
    [commitDraft],
  )

  /** 键盘：上下键步进（阻止滚动），回车提交草稿（等价原生 change 的回车触发） */
  const handleKeyDown = useCallback(
    (e: KeyboardEvent<HTMLInputElement>) => {
      if (e.key === 'ArrowUp') {
        e.preventDefault()
        handleIncrement()
        return
      }
      if (e.key === 'ArrowDown') {
        e.preventDefault()
        handleDecrement()
        return
      }
      if (e.key === 'Enter') {
        commitDraft(e.currentTarget.value)
      }
    },
    [handleIncrement, handleDecrement, commitDraft],
  )

  return {
    state,
    currentValue,
    displayValue,
    wrapperClasses,
    sxStyle,
    ariaAttrs,
    ariaInvalid,
    isDecreaseDisabled,
    isIncreaseDisabled,
    handleIncrement,
    handleDecrement,
    handleDraftChange,
    handleBlur,
    handleKeyDown,
  }
}
