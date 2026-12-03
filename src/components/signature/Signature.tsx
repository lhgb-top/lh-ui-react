/**
 * Signature 组件（薄渲染层）
 *
 * 渲染规则与各端 signature 契约一一对应（web 端 canvas 2d 形态）：
 * div.lh-signature[--disabled][--eraser]（role=img + aria-label）
 *   > canvas.__canvas（pointer 事件 → toSignaturePoint → drawSmoothSegment 增量）
 *   + span.__placeholder（空态条件渲染，pointer-events: none）。
 *
 * 命令式 API（LhSignatureRef）：toDataURL / clear / undo / isEmpty，
 * 由 forwardRef + useImperativeHandle 暴露，受控 / 非受控均可使用。
 */
import { forwardRef, useImperativeHandle } from 'react'
import { useLhSignature } from './use-signature'
import type { LhSignatureProps, LhSignatureRef } from './types'

export const LhSignature = forwardRef<LhSignatureRef, LhSignatureProps>((props, ref) => {
  const {
    canvasRef,
    rootClasses,
    rootStyle,
    ariaLabel,
    blank,
    placeholder,
    onPointerDown,
    onPointerLeave,
    toDataURL,
    clear,
    undo,
    isEmpty,
  } = useLhSignature(props)

  useImperativeHandle(ref, () => ({ toDataURL, clear, undo, isEmpty }), [
    toDataURL,
    clear,
    undo,
    isEmpty,
  ])

  return (
    <div
      className={rootClasses}
      style={rootStyle}
      role="img"
      aria-label={ariaLabel}
    >
      <canvas
        ref={canvasRef}
        className="lh-signature__canvas"
        onPointerDown={onPointerDown}
        onPointerLeave={onPointerLeave}
      />
      {blank ? <span className="lh-signature__placeholder">{placeholder}</span> : null}
    </div>
  )
})

LhSignature.displayName = 'LhSignature'
