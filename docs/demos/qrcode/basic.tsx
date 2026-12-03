import { LhQrcode } from '@lh-ui/react'

/**
 * Qrcode demo：默认 / 纠错级别 / 自定义颜色 / 尺寸 / 中文与超链接。
 */
export default function QrcodeBasic() {
  return (
    <div className="demo-row" style={{ gap: 28, alignItems: 'center', flexWrap: 'wrap' }}>
      <LhQrcode value="https://lh-ui.lhgb.top" />
      <LhQrcode value="https://lh-ui.lhgb.top" level="H" color="#E4007E" />
      <LhQrcode value="lh-ui 跨端组件库家族" size={160} margin={2} />
      <LhQrcode value="version 锁定 v5" version={5} bgColor="#F2F3F5" />
    </div>
  )
}
