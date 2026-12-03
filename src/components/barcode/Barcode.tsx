/**
 * Barcode 组件（薄渲染层）
 *
 * 渲染规则与各端 barcode 契约一一对应（web 端 SVG 形态，对齐
 * 本仓 qrcode 组件）：
 * span.lh-barcode（role=img）> svg.__svg（viewBox 0 0 modules 1，
 * preserveAspectRatio=none 使条按 height 自由拉伸）
 *   > 背景矩形（bgColor 传入时）+ path（深色条路径，fill=color）
 *   + __text（showText 时渲染可读数字）。
 * 空态（空文本 / 非法输入抛错）：保留根节点与无障碍属性，不渲染 svg。
 */
import { useLhBarcode } from './use-barcode'
import type { LhBarcodeProps } from './types'

export function LhBarcode(props: LhBarcodeProps) {
  const { resolved, result, svgPath, sxStyle, ariaLabel } = useLhBarcode(props)
  const { color, bgColor } = props

  return (
    <span
      className="lh-barcode"
      style={sxStyle}
      role="img"
      aria-label={ariaLabel ?? '条形码'}
    >
      {result ? (
        <>
          <svg
            className="lh-barcode__svg"
            width={result.modules}
            height={resolved.height}
            viewBox={`0 0 ${result.modules} 1`}
            preserveAspectRatio="none"
          >
            {bgColor ? (
              <rect x={0} y={0} width={result.modules} height={1} fill={bgColor} />
            ) : null}
            <path
              d={svgPath}
              fill={color}
              // 未传 color 时走样式令牌兜底（presentation 属性不支持 var()，故用内联样式）
              style={color ? undefined : { fill: 'var(--lh-text-primary, #1D2129)' }}
            />
          </svg>
          {resolved.showText ? (
            <div className="lh-barcode__text">{result.text}</div>
          ) : null}
        </>
      ) : null}
    </span>
  )
}

LhBarcode.displayName = 'LhBarcode'
