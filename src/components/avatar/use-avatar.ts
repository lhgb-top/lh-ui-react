/**
 * Avatar 胶水层：share/core/avatar 纯函数组合
 *
 * 对应 plus 的 packages/components/avatar/src/index.vue 的 <script setup> 部分。
 * 回退顺序与 plus 一致：src 图片 → icon 图标 → text 首字 → 自定义兜底；
 * 图片加载失败记录内部状态并触发 onError。
 */
import { useEffect, useMemo, useState } from 'react'
import type { SyntheticEvent } from 'react'
import { getAvatarClassNames, getAvatarText, isImageSource } from '@lh-ui/share/core/avatar'
import { sxToStyle } from '@lh-ui/share/core/shared'
import type { LhAvatarProps } from './types'

export function useLhAvatar(props: LhAvatarProps) {
  const { size = 'medium', shape = 'circle', src, text, fit = 'cover', onError } = props

  /** 图片加载失败标记；src 变化时重置，避免换图后仍停留在失败态 */
  const [loadError, setLoadError] = useState(false)
  useEffect(() => {
    setLoadError(false)
  }, [src])

  /** 根元素类名：lh-avatar + 尺寸/形状修饰类 */
  const avatarClasses = useMemo(() => getAvatarClassNames({ size, shape }), [size, shape])

  /** 文字头像首字（emoji 等增补平面字符按码点提取） */
  const avatarText = useMemo(() => getAvatarText(text ?? ''), [text])

  const sxStyle = useMemo(() => sxToStyle(props.sx ?? {}), [props.sx])

  /** 是否走图片分支：src 非空（或非图片扩展名）且未加载失败 */
  const showImage = useMemo(() => isImageSource(src) && !loadError, [src, loadError])

  /** 图片分支由 <img alt> 自身命名；图标/文字分支由 alt 提供无障碍名称 */
  const avatarRole = showImage ? undefined : 'img'

  /** 图片填充模式（对应 plus 模板的 { objectFit: props.fit }） */
  const imgStyle = useMemo(() => ({ objectFit: fit }), [fit])

  const handleError = (e: SyntheticEvent<HTMLImageElement>) => {
    setLoadError(true)
    onError?.(e)
  }

  return { avatarClasses, sxStyle, avatarText, showImage, avatarRole, imgStyle, handleError }
}
