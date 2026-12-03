/**
 * Result 组件（薄渲染层）
 *
 * 渲染规则与 lh-ui-plus 的 result 模板一一对应：
 * div.lh-result[role=status] > 图标位 + 标题 + 副标题（可选）+ 操作区（可选）
 */
import { forwardRef } from 'react'
import { LhIcon } from '../icon'
import { useLhResult } from './use-result'
import type { LhResultProps } from './types'

export const LhResult = forwardRef<HTMLDivElement, LhResultProps>((props, ref) => {
  const { title = '', subTitle, extra } = props
  const { iconName, iconSize, resultClasses, sxStyle } = useLhResult(props)

  return (
    <div ref={ref} className={resultClasses.join(' ')} style={sxStyle} role="status">
      {iconName ? (
        <div className="lh-result__icon">
          <LhIcon name={iconName} size={iconSize} />
        </div>
      ) : null}
      <div className="lh-result__title">{title}</div>
      {subTitle != null ? <div className="lh-result__subtitle">{subTitle}</div> : null}
      {extra ? <div className="lh-result__extra">{extra}</div> : null}
    </div>
  )
})

LhResult.displayName = 'LhResult'
