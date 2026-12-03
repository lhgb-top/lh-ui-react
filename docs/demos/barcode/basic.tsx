import { LhBarcode } from '@lh-ui/react'

/**
 * Barcode demo：CODE128（ASCII）/ EAN13（含校验位）/ 颜色与静区 / 可读数字。
 */
export default function BarcodeBasic() {
  return (
    <div className="demo-row" style={{ gap: 28, alignItems: 'center', flexWrap: 'wrap' }}>
      <LhBarcode value="1234567890" />
      <LhBarcode value="LH-UI-2026" height={80} margin={6} />
      <LhBarcode value="690123456789" type="EAN13" showText />
      <LhBarcode value="ABC-987" height={48} color="#E4007E" showText />
      <LhBarcode value="0000000000000" type="EAN13" bgColor="#F2F3F5" showText />
    </div>
  )
}
