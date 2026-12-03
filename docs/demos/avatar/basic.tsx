import { LhAvatar, useLhLocale } from '@lh-ui/react'

/** demo 用图片：内联 SVG 头像，避免依赖外部资源 */
const AVATAR_SRC = `data:image/svg+xml;utf8,${encodeURIComponent(
  '<svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 80 80">' +
    '<rect width="80" height="80" fill="#E8EDF3"/>' +
    '<circle cx="40" cy="30" r="13" fill="#2B4C7C"/>' +
    '<path d="M14 70c4-16 13-22 26-22s22 6 26 22z" fill="#2B4C7C"/>' +
    '</svg>',
)}`

/** 图片加载失败时的回退演示地址（站内不存在该资源，加载失败后回退到文字头像） */
const BROKEN_SRC = '/avatars/missing.png'

export default function AvatarBasic() {
  const { t } = useLhLocale()

  return (
    <div className="demo-column">
      <div className="demo-row">
        <LhAvatar src={AVATAR_SRC} />
        <LhAvatar src={AVATAR_SRC} shape="square" />
        <LhAvatar text={t('docs.avatar.ink')} />
        <LhAvatar text={t('docs.avatar.danqing')} shape="square" />
        <LhAvatar icon="user" />
      </div>
      <div className="demo-row">
        <LhAvatar text={t('docs.avatar.ink')} size="mini" />
        <LhAvatar text={t('docs.avatar.ink')} size="small" />
        <LhAvatar text={t('docs.avatar.ink')} size="medium" />
        <LhAvatar text={t('docs.avatar.ink')} size="large" />
        <LhAvatar text={t('docs.avatar.ink')} size="x-large" />
      </div>
      <div className="demo-row">
        <LhAvatar src={BROKEN_SRC} text={t('docs.avatar.ink')} />
        <LhAvatar src={BROKEN_SRC} icon="user" />
      </div>
    </div>
  )
}
