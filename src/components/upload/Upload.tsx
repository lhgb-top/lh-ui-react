/**
 * Upload 组件（薄渲染层）
 *
 * 渲染规则与 lh-ui-plus 的 upload 模板一一对应：
 * - 隐藏的 input[type=file]（clip 裁剪出视觉但保留在无障碍树，aria-label 命名）
 * - 触发区 role="button" + tabindex + Enter/Space 打开文件选择，禁用时移出交互
 * - drag 模式：根元素接 dragover / dragleave / drop（均 preventDefault），
 *   dragover 时根元素挂 lh-upload--dragover 修饰类（样式源高亮拖拽区）
 * - 文件列表：名称 / 大小 / 进度条（role=progressbar）/ 失败原因 / 成功标记 / 移除按钮
 * - 校验失败信息以 role="alert" 播报
 */
import { forwardRef } from 'react'
import { formatFileSize } from '@lh-ui/share/core/upload'
import { useLhUpload } from './use-upload'
import type { LhUploadProps } from './types'

export const LhUpload = forwardRef<HTMLDivElement, LhUploadProps>((props, ref) => {
  const {
    multiple,
    drag,
    disabled,
    inputRef,
    files,
    errorMessage,
    acceptAttr,
    uploadClasses,
    uploadStyle,
    triggerAria,
    openFileDialog,
    handleTriggerKeydown,
    handleInputChange,
    handleDragOver,
    handleDragLeave,
    handleDrop,
    remove,
    fileClassNames,
    t,
  } = useLhUpload(props)

  return (
    <div
      ref={ref}
      className={uploadClasses.join(' ')}
      style={uploadStyle}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
    >
      <input
        ref={inputRef}
        type="file"
        className="lh-upload__input"
        multiple={multiple || undefined}
        accept={acceptAttr}
        disabled={disabled || undefined}
        aria-label={t('upload.select', '选择文件')}
        onChange={handleInputChange}
      />

      <div
        className="lh-upload__trigger"
        {...triggerAria}
        tabIndex={disabled ? -1 : 0}
        onClick={openFileDialog}
        onKeyDown={handleTriggerKeydown}
      >
        {props.children ?? (
          <span className="lh-upload__hint">
            {drag ? t('upload.drag', '将文件拖到此处，或点击上传') : t('upload.select', '选择文件')}
          </span>
        )}
      </div>

      {files.length > 0 && (
        <ul className="lh-upload__list" aria-label={t('upload.list', '文件列表')}>
          {files.map((file) => (
            <li key={file.uid} className={fileClassNames(file.status).join(' ')}>
              <span className="lh-upload__file-name">{file.name}</span>
              <span className="lh-upload__file-size">{formatFileSize(file.size)}</span>

              {file.status === 'uploading' && (
                <span
                  className="lh-upload__progress"
                  role="progressbar"
                  aria-valuenow={file.percent}
                  aria-valuemin={0}
                  aria-valuemax={100}
                >
                  <span
                    className="lh-upload__progress-bar"
                    style={{ width: `${file.percent}%` }}
                  />
                </span>
              )}
              {file.status === 'fail' && (
                <span className="lh-upload__file-error">
                  {file.error || t('upload.fail', '上传失败')}
                </span>
              )}
              {file.status === 'success' && (
                <span className="lh-upload__file-success" aria-hidden="true">
                  ✓
                </span>
              )}

              <button
                type="button"
                className="lh-upload__file-remove"
                aria-label={`${t('upload.remove', '移除')} ${file.name}`}
                onClick={() => remove(file.uid)}
              >
                ✕
              </button>
            </li>
          ))}
        </ul>
      )}

      {errorMessage && (
        <p className="lh-upload__error" role="alert">
          {errorMessage}
        </p>
      )}
    </div>
  )
})

LhUpload.displayName = 'LhUpload'
