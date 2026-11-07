/**
 * Rate 胶水层：share/core/rate 纯函数组合
 *
 * 对应 plus 的 packages/components/rate/src/index.vue 的 <script setup> 部分。
 * 计算规则与 plus 一致：value 钳制到 [0, max]；半星按 0.5 步进；
 * 星级填充档位 full / half / empty；aria 与分数文案共用 `{n} 星` 模板；
 * 键盘四向 ±1（半星 ±0.5）、Home 归零、End 打满。
 */
import { useCallback, useMemo } from 'react'
import type { KeyboardEvent, MouseEvent } from 'react'
import {
  clampRate,
  getRateAriaText,
  getRateClassNames,
  getStarFill,
  stepRate,
} from '@lh-ui/share/core/rate'
import { LH_KEYS, sxToStyle } from '@lh-ui/share/core/shared'
import { useControlled } from '../../hooks'
import { useLhLocale } from '../../locale'
import type { LhRateProps } from './types'

export function useLhRate(props: LhRateProps) {
  const {
    value,
    defaultValue,
    max = 5,
    allowHalf = false,
    readonly = false,
    disabled = false,
    scoreTemplate,
    onChange,
  } = props

  const { t } = useLhLocale()
  // useLhLocale 订阅 version：语言切换时本组件自动重渲染并取新文案（对应 plus 读 version.value）
  const starsTemplate = t('rate.stars', '{n} 星')

  const [internalValue, setInternalValue] = useControlled<number>({
    value,
    defaultValue,
    onChange,
  })

  /** 当前评分：钳制到 [0, max]（undefined 走 core 缺省归 0） */
  const current = clampRate(internalValue, max)

  /** 根 aria 文案与分数文本（scoreTemplate 优先） */
  const ariaText = getRateAriaText(current, starsTemplate)
  const scoreText = getRateAriaText(current, scoreTemplate ?? starsTemplate)

  const rateClasses = useMemo(
    () => getRateClassNames({ max, value: current, allowHalf, readonly, disabled }),
    [max, current, allowHalf, readonly, disabled],
  )

  const sxStyle = useMemo(() => sxToStyle(props.sx ?? {}), [props.sx])

  /** 第 i 颗星（1 起）的填充档位 */
  const fillOf = useCallback(
    (i: number) => getStarFill(current, i, allowHalf),
    [current, allowHalf],
  )

  /** 第 i 颗星的屏读文案（`i 星`） */
  const starAria = useCallback((i: number) => getRateAriaText(i, starsTemplate), [starsTemplate])

  /** roving tabindex：当前评分所在的星（value 为 0 时首星）可 Tab 进入，其余 -1 */
  const tabIndexOf = useCallback(
    (i: number) => (i === Math.ceil(current) || (current === 0 && i === 1) ? 0 : -1),
    [current],
  )

  const commit = useCallback(
    (next: number) => {
      const clamped = clampRate(next, max)
      if (clamped === current) return
      setInternalValue(clamped)
    },
    [max, current, setInternalValue],
  )

  /** 点击第 i 颗星：半星模式下命中左半区取 i - 0.5 */
  const select = useCallback(
    (i: number, event?: MouseEvent<HTMLButtonElement>) => {
      if (disabled) return
      if (allowHalf && event) {
        const target = event.currentTarget
        // offsetX 属原生事件（React 合成事件不带）；jsdom 不实现时安全退化为整星
        const offsetX = event.nativeEvent.offsetX
        if (target && typeof offsetX === 'number' && offsetX < target.clientWidth / 2) {
          commit(i - 0.5)
          return
        }
      }
      commit(i)
    },
    [disabled, allowHalf, commit],
  )

  /** 键盘调分：四向步进、Home 归零、End 打满（与 plus 的 handleKeydown 一致） */
  const handleKeydown = useCallback(
    (event: KeyboardEvent<HTMLDivElement>) => {
      if (disabled) return
      const actions: Record<string, () => void> = {
        [LH_KEYS.ArrowRight]: () => commit(stepRate(current, 1, allowHalf, max)),
        [LH_KEYS.ArrowUp]: () => commit(stepRate(current, 1, allowHalf, max)),
        [LH_KEYS.ArrowLeft]: () => commit(stepRate(current, -1, allowHalf, max)),
        [LH_KEYS.ArrowDown]: () => commit(stepRate(current, -1, allowHalf, max)),
        [LH_KEYS.Home]: () => commit(0),
        [LH_KEYS.End]: () => commit(max),
      }
      const action = actions[event.key]
      if (action) {
        event.preventDefault()
        action()
      }
    },
    [disabled, current, allowHalf, max, commit],
  )

  return {
    current,
    ariaText,
    scoreText,
    rateClasses,
    sxStyle,
    fillOf,
    starAria,
    tabIndexOf,
    select,
    handleKeydown,
  }
}
