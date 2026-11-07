/**
 * Affix 组件（薄渲染层）
 *
 * 渲染规则与 lh-ui-plus 的 affix 模板一一对应：
 * - 外层占位元素 lh-affix-placeholder（固定时以显式高度撑住文档流防跳动）
 * - 内层根元素 lh-affix 承载 BEM 修饰类（固定态 lh-affix--fixed）与定位样式
 * - children 对应 plus 的默认插槽；ref 转发到内层根元素（BEM 根，与 badge / backtop 一致）
 */
import { forwardRef } from 'react'
import { useLhAffix } from './use-affix'
import type { LhAffixProps } from './types'

export const LhAffix = forwardRef<HTMLDivElement, LhAffixProps>((props, ref) => {
  const { children } = props
  const { placeholderRef, affixClasses, affixStyle, placeholderStyle } = useLhAffix(props)

  return (
    <div ref={placeholderRef} className="lh-affix-placeholder" style={placeholderStyle}>
      <div ref={ref} className={affixClasses.join(' ')} style={affixStyle}>
        {children}
      </div>
    </div>
  )
})

LhAffix.displayName = 'LhAffix'
