/**
 * Rate 组件（薄渲染层）
 *
 * 渲染规则与 lh-ui-plus 的 rate 模板一一对应：
 * - 只读态：div role="img"（aria-label 星级文本）+ 无交互星 span（--static，aria-hidden）
 * - 交互态：div role="radiogroup"（keydown 承载键盘调分）+ 每星真实 button（role="radio"，
 *   roving tabindex，aria-checked），半星模式下点左半区计半星
 * - showScore 时两种形态都渲染 lh-rate__score 分数文本
 */
import { forwardRef } from 'react'
import { useLhRate } from './use-rate'
import type { LhRateProps } from './types'

export const LhRate = forwardRef<HTMLDivElement, LhRateProps>((props, ref) => {
  const { max = 5, disabled = false, character, showScore = false } = props
  const {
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
  } = useLhRate(props)

  /** 星序号 1..max（与 plus 的 v-for="i in max" 一致） */
  const starIndexes = Array.from({ length: max }, (_, i) => i + 1)

  if (props.readonly) {
    return (
      <div ref={ref} className={rateClasses.join(' ')} style={sxStyle} role="img" aria-label={ariaText}>
        {starIndexes.map((i) => (
          <span
            key={i}
            className={[
              'lh-rate__star',
              'lh-rate__star--static',
              `lh-rate__star--${fillOf(i)}`,
            ].join(' ')}
            aria-hidden="true"
          >
            {character ?? '★'}
          </span>
        ))}
        {showScore && <span className="lh-rate__score">{scoreText}</span>}
      </div>
    )
  }

  return (
    <div
      ref={ref}
      className={rateClasses.join(' ')}
      style={sxStyle}
      role="radiogroup"
      aria-label={ariaText}
      onKeyDown={handleKeydown}
    >
      {starIndexes.map((i) => (
        <button
          key={i}
          type="button"
          className={['lh-rate__star', `lh-rate__star--${fillOf(i)}`].join(' ')}
          role="radio"
          aria-checked={current === i}
          aria-label={starAria(i)}
          disabled={disabled || undefined}
          tabIndex={tabIndexOf(i)}
          onClick={(event) => select(i, event)}
        >
          {character ?? '★'}
        </button>
      ))}
      {showScore && <span className="lh-rate__score">{scoreText}</span>}
    </div>
  )
})

LhRate.displayName = 'LhRate'
