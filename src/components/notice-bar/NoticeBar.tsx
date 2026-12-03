/**
 * NoticeBar 组件（薄渲染层）
 *
 * 渲染规则与各端 notice-bar 契约一一对应：
 * div.lh-notice-bar > __icon（左侧通告图标）+ __viewport（点击重播）
 *   > __content（rAF 驱动位移的滚动文本）+ __close（关闭按钮）。
 * 无文案或关闭后不渲染。
 */
import { LhIcon } from '../icon'
import { useLhNoticeBar } from './use-notice-bar'
import type { LhIconName } from '@lh-ui/share/core/icon'
import type { LhNoticeBarProps } from './types'

export function LhNoticeBar(props: LhNoticeBarProps) {
  const {
    resolved,
    closed,
    lines,
    rootClasses,
    sxStyle,
    ariaLabel,
    viewportRef,
    contentRef,
    loopText,
    closeLabel,
    announcementLabel,
    handleClose,
    handleReplay,
  } = useLhNoticeBar(props)

  if (lines.length === 0 || closed) return null

  return (
    <div className={rootClasses} style={sxStyle} aria-label={ariaLabel}>
      {resolved.leftIcon ? (
        <LhIcon
          name={resolved.leftIcon as LhIconName}
          className="lh-notice-bar__icon"
          decorative={false}
          ariaLabel={announcementLabel}
        />
      ) : null}
      <div
        className="lh-notice-bar__viewport"
        ref={viewportRef}
        onClick={handleReplay}
      >
        <div className="lh-notice-bar__content" ref={contentRef}>
          {loopText}
        </div>
      </div>
      {resolved.closeable ? (
        <button
          type="button"
          className="lh-notice-bar__close"
          aria-label={closeLabel}
          onClick={handleClose}
        >
          <LhIcon name="close" />
        </button>
      ) : null}
    </div>
  )
}

LhNoticeBar.displayName = 'LhNoticeBar'
