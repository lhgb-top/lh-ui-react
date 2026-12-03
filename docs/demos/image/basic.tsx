import { useState } from 'react'
import { LhButton, LhImage, LhImageViewer, useLhLocale } from '@lh-ui/react'

/**
 * 内联 SVG 示意图（data URL），避免 demo 依赖外部图源：
 * 底色随 tone 变化 + 居中水墨圆，SVG 天然可缩放，适配不同预览尺寸。
 */
function inkImage(width: number, height: number, tone: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">` +
      `<rect width="${width}" height="${height}" fill="${tone}"/>` +
      `<circle cx="${width / 2}" cy="${height / 2}" r="${Math.min(width, height) / 3}" fill="#2B4C7C"/>` +
      '</svg>',
  )}`
}

/** 基础 / fit 演示图（240x140），演示盒为 110x80，可看出 none / scale-down 的裁切差异 */
const INK_SRC = inkImage(240, 140, '#E8EDF3')
/** 预览大图：两张不同底色的 600x400 */
const PREVIEW_LIST = [inkImage(600, 400, '#F3EFE8'), inkImage(600, 400, '#E3E9F2')]
/** 懒加载演示图：四张不同底色的 240x90 */
const LAZY_TONES = ['#E8EDF3', '#EFE8E0', '#E3E9F2', '#EAE6F0']

/** 图片加载失败演示地址（站内不存在该资源，加载失败后切换为失败占位） */
const BROKEN_SRC = '/images/missing.png'

const FITS = ['fill', 'contain', 'cover', 'none', 'scale-down'] as const

export default function ImageBasic() {
  const { t } = useLhLocale()
  /** 独立预览器显隐：React 版渲染即打开，用条件渲染控制（对应 plus 的 v-if） */
  const [standaloneOpen, setStandaloneOpen] = useState(false)

  return (
    <div className="demo-column">
      <div className="demo-row">
        <LhImage src={INK_SRC} alt={t('docs.image.basicAlt')} sx={{ w: 240, h: 140 }} />
        <LhImage src={BROKEN_SRC} alt={t('docs.image.brokenAlt')} sx={{ w: 240, h: 140 }} />
      </div>
      <div className="demo-row">
        {FITS.map((fit) => (
          <LhImage key={fit} src={INK_SRC} alt={`fit=${fit}`} fit={fit} sx={{ w: 110, h: 80 }} />
        ))}
      </div>
      <div className="demo-row">
        <LhImage
          src={INK_SRC}
          alt={t('docs.image.previewAlt')}
          preview
          previewSrcList={PREVIEW_LIST}
          sx={{ w: 240, h: 140 }}
        />
        <LhButton onClick={() => setStandaloneOpen(true)}>{t('docs.image.openViewer')}</LhButton>
        {standaloneOpen && (
          <LhImageViewer
            images={PREVIEW_LIST}
            initialIndex={1}
            onClose={() => setStandaloneOpen(false)}
          />
        )}
      </div>
      <div className="demo-row">
        <div style={{ maxHeight: 120, overflowY: 'auto', width: '100%' }}>
          {LAZY_TONES.map((tone, i) => (
            <LhImage
              key={tone}
              src={inkImage(240, 90, tone)}
              alt={`${t('docs.image.lazyAlt')} ${i + 1}`}
              lazy
              sx={{ w: 240, h: 90, mb: 1, display: 'block' }}
            />
          ))}
        </div>
      </div>
    </div>
  )
}
