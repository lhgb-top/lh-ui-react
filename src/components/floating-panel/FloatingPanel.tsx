/**
 * FloatingPanel 组件（薄渲染层）
 *
 * 渲染规则与各端 floating-panel 契约一一对应（web 端 fixed 底部面板）：
 * div.lh-floating-panel[--disabled][--safe-area][--content-draggable][--dragging]
 *   > div.__header（拖拽把手区，pointerdown 起拖）
 *       > renderHeader() 或默认 div.__handle
 *   > div.__content（children；contentDraggable 时整区可拖）。
 *
 * 高度由根内联 style 承载（档位锚点 px / 拖拽跟手值），过渡交给 SCSS，
 * 拖拽中叠加 --dragging 关闭过渡实现即时跟手。
 */
import { useLhFloatingPanel } from './use-floating-panel'
import type { LhFloatingPanelProps } from './types'

export function LhFloatingPanel(props: LhFloatingPanelProps) {
  const { children, renderHeader } = props
  const { resolved, rootClasses, rootStyle, ariaLabel, onDragStart } = useLhFloatingPanel(props)

  return (
    <div
      className={rootClasses}
      style={rootStyle}
      role="region"
      aria-label={ariaLabel}
    >
      <div
        className="lh-floating-panel__header"
        onPointerDown={onDragStart}
      >
        {renderHeader ? renderHeader() : <div className="lh-floating-panel__handle" />}
      </div>
      <div
        className="lh-floating-panel__content"
        onPointerDown={resolved.contentDraggable ? onDragStart : undefined}
      >
        {children}
      </div>
    </div>
  )
}

LhFloatingPanel.displayName = 'LhFloatingPanel'
