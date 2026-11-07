/**
 * Backtop 组件（薄渲染层）
 *
 * 渲染规则与 lh-ui-plus 的 backtop 模板一一对应：
 * - 真实 <button type="button">，可见时才挂载（对应 plus 的 v-if；隐藏时移出焦点树）
 * - 根类名 lh-backtop，可见修饰类 lh-backtop--visible 由 core 计算
 * - 默认内容为上箭头内联 SVG（aria-hidden，纯装饰）；children 覆盖（plus 的 #default 插槽）
 * - 无过渡组件：淡入淡出由 share 样式表的 lh-backtop-fade 过渡类名承载
 */
import { forwardRef } from 'react'
import { useLhBacktop } from './use-backtop'
import type { LhBacktopProps } from './types'

export const LhBacktop = forwardRef<HTMLButtonElement, LhBacktopProps>((props, ref) => {
  const { children } = props
  const { visible, backtopClasses, backtopStyle, handleClick, ariaLabel } = useLhBacktop(props)

  if (!visible) return null

  return (
    <button
      ref={ref}
      type="button"
      className={backtopClasses.join(' ')}
      style={backtopStyle}
      aria-label={ariaLabel}
      onClick={handleClick}
    >
      {children ?? (
        <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
          <path
            fill="currentColor"
            d="M12 5l7 7-1.4 1.4L13 8.8V19h-2V8.8l-4.6 4.6L5 12z"
          />
        </svg>
      )}
    </button>
  )
})

LhBacktop.displayName = 'LhBacktop'
