import { LhBadge, LhButton, useLhLocale } from '@lh-ui/react'

export default function BadgeBasic() {
  const { t } = useLhLocale()

  return (
    <div className="demo-row">
      <LhBadge value={5}>
        <LhButton>{t('docs.badge.messages')}</LhButton>
      </LhBadge>
      <LhBadge value={120} max={99}>
        <LhButton>{t('docs.badge.replies')}</LhButton>
      </LhBadge>
      <LhBadge isDot>
        <LhButton>{t('docs.badge.notifications')}</LhButton>
      </LhBadge>
      <LhBadge value={0} showZero>
        <LhButton>{t('docs.badge.todo')}</LhButton>
      </LhBadge>
      <LhBadge content="new" type="success">
        <LhButton>{t('docs.badge.updates')}</LhButton>
      </LhBadge>
    </div>
  )
}
