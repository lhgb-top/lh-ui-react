import { useRef, useState } from 'react'
import { LhSignature, type LhSignatureRef } from '@lh-ui/react'

/**
 * Signature demo：辅助线 + 撤销 / 清空 / 空态判定 / 导出预览 + 橡皮擦。
 */
export default function SignatureBasic() {
  const ref = useRef<LhSignatureRef>(null)
  const [blank, setBlank] = useState(true)
  const [preview, setPreview] = useState<string | null>(null)

  return (
    <div
      className="demo-col"
      style={{ gap: 16, maxWidth: 520 }}
    >
      <LhSignature
        ref={ref}
        guideline
        height={180}
        penColor="#1D2129"
        backgroundColor="#FFFFFF"
        onStart={() => setPreview(null)}
        onEnd={() => setBlank(false)}
      />
      <div
        className="demo-row"
        style={{ gap: 12 }}
      >
        <button
          type="button"
          onClick={() => ref.current?.undo()}
        >
          撤销
        </button>
        <button
          type="button"
          onClick={() => {
            ref.current?.clear()
            setBlank(true)
          }}
        >
          清空
        </button>
        <button
          type="button"
          onClick={() => setPreview(ref.current?.toDataURL() ?? null)}
        >
          导出预览
        </button>
        <span>isEmpty: {String(blank)}</span>
      </div>
      {preview ? (
        <img
          src={preview}
          alt="签名导出预览"
          style={{ maxWidth: 240, border: '1px solid var(--lh-border-color-base, #C9CDD4)' }}
        />
      ) : null}

      <div style={{ marginTop: 8 }}>
        <LhSignature
          eraser
          height={120}
        />
      </div>
    </div>
  )
}
