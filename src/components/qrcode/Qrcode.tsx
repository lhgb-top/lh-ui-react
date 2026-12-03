/**
 * Qrcode 组件（薄渲染层）
 *
 * 渲染规则与各端 qrcode 契约一一对应（web 端 SVG 形态）：
 * span.lh-qrcode（role=img）> svg.__svg（viewBox 0 0 total total）
 *   > 背景矩形（bgColor 传入时）+ path（深色模块路径，fill=color）。
 *
 * 空态（空文本 / 超容量抛错）：保留根节点与无障碍属性，不渲染 svg。
 */
import { useLhQrcode } from './use-qrcode'
import type { LhQrcodeProps } from './types'

export function LhQrcode(props: LhQrcodeProps) {
  const { matrix, svgPath, total, size, rootClasses, sxStyle, ariaLabel } =
    useLhQrcode(props)
  const { color, bgColor } = props

  return (
    <span
      className={rootClasses}
      style={sxStyle}
      role="img"
      aria-label={ariaLabel ?? '二维码'}
    >
      {matrix ? (
        <svg
          className="lh-qrcode__svg"
          width={size}
          height={size}
          viewBox={`0 0 ${total} ${total}`}
        >
          {bgColor ? (
            <rect x={0} y={0} width={total} height={total} fill={bgColor} />
          ) : null}
          <path
            d={svgPath}
            fill={color}
            // 未传 color 时走样式令牌兜底（presentation 属性不支持 var()，故用内联样式）
            style={color ? undefined : { fill: 'var(--lh-text-primary, #1D2129)' }}
          />
        </svg>
      ) : null}
    </span>
  )
}

LhQrcode.displayName = 'LhQrcode'
