import { LhUpload, useLhLocale } from '@lh-ui/react'
import type { LhUploadRequest } from '@lh-ui/react'

/**
 * 模拟上传请求：每 200ms 前进 20%，完成后返回示例地址。
 * 真实场景由使用方封装 fetch / XMLHttpRequest（在 XHR 的 onprogress 里调 onProgress）。
 */
const fakeRequest: LhUploadRequest = ({ file, onProgress }) =>
  new Promise((resolve) => {
    let percent = 0
    const timer = setInterval(() => {
      percent += 20
      onProgress(percent)
      if (percent >= 100) {
        clearInterval(timer)
        resolve({ url: `https://example.com/${file.name}` })
      }
    }, 200)
  })

export default function UploadBasic() {
  const { t } = useLhLocale()

  return (
    <div className="demo-col">
      <p style={{ margin: 0 }}>{t('docs.upload.requestNote')}</p>

      <p style={{ margin: 0 }}>{t('docs.upload.basic')}</p>
      <LhUpload maxSize={1024 * 1024} accept={['.png', '.jpg']} />

      <p style={{ margin: 0 }}>{t('docs.upload.drag')}</p>
      <LhUpload drag multiple request={fakeRequest} />

      <p style={{ margin: 0 }}>{t('docs.upload.limit')}</p>
      <div className="demo-row" style={{ alignItems: 'flex-start' }}>
        <LhUpload disabled />
        <LhUpload maxCount={2} />
      </div>
    </div>
  )
}
