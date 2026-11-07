/**
 * Text 组件（薄渲染层）
 *
 * 渲染规则与 lh-ui-plus 的 text 模板一一对应：
 * 按 level 渲染对应标签（h1~h6 / p / caption→span），修饰全部落 BEM 类名；
 * copyable 时文案后追加复制按钮。
 */
import { forwardRef } from 'react'
import type { ElementType } from 'react'
import { useLhText } from './use-text'
import type { LhTextProps } from './types'

export const LhText = forwardRef<HTMLElement, LhTextProps>((props, ref) => {
  const { children } = props
  const {
    tag,
    textClasses,
    textAria,
    rootStyle,
    copyable,
    copied,
    copyLabel,
    copyButtonId,
    handleCopy,
  } = useLhText(props)

  // 动态标签：level 决定元素（h1~h6 / p / caption→span），ElementType 使 ref/属性按宽松类型落图
  const Tag = tag as ElementType

  return (
    <Tag ref={ref} className={textClasses.join(' ')} style={rootStyle} {...textAria}>
      {children}
      {copyable ? (
        <button
          type="button"
          id={copyButtonId}
          className={['lh-text__copy', copied && 'lh-text__copy--copied'].filter(Boolean).join(' ')}
          disabled={props.disabled}
          aria-label={copyLabel}
          onClick={handleCopy}
        >
          {copyLabel}
        </button>
      ) : null}
    </Tag>
  )
})

LhText.displayName = 'LhText'
