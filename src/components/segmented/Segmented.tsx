/**
 * Segmented 组件（薄渲染层）
 *
 * 渲染规则与 lh-ui-plus 的 segmented 模板一一对应：
 * - 根元素固定 lh-segmented（role="radiogroup"，keydown 承载键盘导航），
 *   修饰类（--disabled / --block）挂根元素
 * - 每个选项是真实 button（role="radio" + aria-checked，roving tabindex），
 *   选中项滑块底色与过渡由 share 样式源驱动
 */
import { forwardRef } from 'react'
import { useLhSegmented } from './use-segmented'
import type { LhSegmentedProps } from './types'

export const LhSegmented = forwardRef<HTMLDivElement, LhSegmentedProps>((props, ref) => {
  const { currentValue, segmentedClasses, sxStyle, normalized, tabIndexOf, select, handleKeydown } =
    useLhSegmented(props)

  return (
    <div
      ref={ref}
      className={segmentedClasses.join(' ')}
      style={sxStyle}
      role="radiogroup"
      onKeyDown={handleKeydown}
    >
      {normalized.map((option, index) => (
        <button
          key={String(option.value)}
          type="button"
          className={[
            'lh-segmented__option',
            option.value === currentValue ? 'lh-segmented__option--checked' : '',
          ]
            .filter(Boolean)
            .join(' ')}
          role="radio"
          aria-checked={option.value === currentValue}
          disabled={props.disabled || option.disabled || undefined}
          tabIndex={tabIndexOf(index)}
          onClick={() => select(option)}
        >
          {option.label}
        </button>
      ))}
    </div>
  )
})

LhSegmented.displayName = 'LhSegmented'
