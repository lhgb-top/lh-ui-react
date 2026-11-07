/**
 * Text 胶水层：share/core/text 纯函数组合
 *
 * 纯展示 + 可复制交互：类名 / 标签 / 省略内联样式全部来自 core；
 * 复制按钮的剪贴板写入在事件处理器内执行，按钮 id 走 useId()
 * （SSR 安全、StrictMode 稳定），render 零副作用，符合 AGENTS.md
 * React 特化纪律 2）。
 */
import { useId, useMemo, useState } from 'react'
import {
  getEllipsisStyle,
  getTextAria,
  getTextClassNames,
  getTextTag,
} from '@lh-ui/share/core/text'
import { sxToStyle } from '@lh-ui/share/core/shared'
import { useLhLocale } from '../../locale'
import type { ReactNode } from 'react'
import type { LhTextProps } from './types'

/** 从子节点提取复制的纯文本（Node 文本连接，兼容多段文本节点） */
function childrenToText(children: ReactNode): string {
  if (typeof children === 'string' || typeof children === 'number') return String(children)
  if (Array.isArray(children)) return children.map(childrenToText).join('')
  return ''
}

export function useLhText(props: LhTextProps) {
  const {
    level = 'p',
    type,
    strong = false,
    italic = false,
    underline = false,
    mark = false,
    code = false,
    ellipsis = false,
    disabled = false,
    copyable = false,
    children,
  } = props
  const { t } = useLhLocale()
  const [copied, setCopied] = useState(false)

  const textClasses = useMemo(
    () =>
      getTextClassNames({
        level,
        type,
        strong,
        italic,
        underline,
        mark,
        code,
        ellipsis,
        disabled,
      }),
    [level, type, strong, italic, underline, mark, code, ellipsis, disabled],
  )

  const tag = useMemo(() => getTextTag(level), [level])

  const ellipsisStyle = useMemo(() => getEllipsisStyle(ellipsis), [ellipsis])

  const sxStyle = useMemo(() => sxToStyle(props.sx ?? {}), [props.sx])

  // 无条件调用（Rules of Hooks）：copyable 为 false 时仅不拼接业务 id
  const copyId = useId()
  const copyButtonId = copyable ? `lh-text-copy-${copyId}` : undefined

  const textAria = useMemo(() => getTextAria({ copyButtonId }), [copyButtonId])

  const handleCopy = () => {
    if (disabled) return
    const text = childrenToText(children)
    if (text === '') return

    // 优先走异步剪贴板 API；降级走 execCommand 兜底（旧 webview / 非 HTTPS 环境）
    const done = () => {
      setCopied(true)
      window.setTimeout(() => setCopied(false), 2000)
    }
    if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(text).then(done).catch(() => {
        if (fallbackCopy(text)) done()
      })
      return
    }
    if (fallbackCopy(text)) done()
  }

  const copyLabel = copied ? t('text.copied', '已复制') : t('text.copy', '复制')

  return {
    tag,
    textClasses,
    textAria,
    /** 样式合并：省略内联样式与 sx 不冲突（前者属性集合互不相交） */
    rootStyle: { ...ellipsisStyle, ...sxStyle },
    copyable,
    copied,
    copyLabel,
    copyButtonId,
    handleCopy,
  }
}

/** execCommand 降级：临时 textarea + 选区复制，HTTPS 之外环境的兜底 */
function fallbackCopy(text: string): boolean {
  if (typeof document === 'undefined') return false
  const textarea = document.createElement('textarea')
  textarea.value = text
  // 移出视口避免聚焦跳动，readonly 减少 IME 干扰
  textarea.setAttribute('readonly', '')
  textarea.style.position = 'absolute'
  textarea.style.left = '-9999px'
  document.body.appendChild(textarea)
  textarea.select()
  // execCommand 抛异常时 ok 保持初值 false（无需在 catch 内重复赋值）
  let ok = false
  try {
    ok = document.execCommand('copy')
  } catch {
    // 忽略：非 HTTPS / 权限受限环境，ok 保持 false
  }
  document.body.removeChild(textarea)
  return ok
}
