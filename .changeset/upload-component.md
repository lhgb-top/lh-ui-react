---
'@lh-ui/react': minor
---

新增 Upload 上传组件：隐藏 `input[type=file]` 触发（aria-label 命名）+ 拖拽区（dragover / dragleave / drop 均 preventDefault，对齐 plus），文件列表含名称 / 大小 / 进度（role=progressbar）/ 失败原因 / 移除按钮；校验链（maxCount → maxSize → accept）与状态机（ready / uploading / success / fail）全部复用 `@lh-ui/share/core/upload` 纯函数（归一 accept、uid、不可变 patch / remove）；上传请求由使用方经 `request` prop 提供（库不内置 HTTP 客户端，进度经 onProgress 回调驱动，真实 XHR 在使用方 onprogress 里调用）；plus 的 `@change` / `@success` / `@error` / `@remove` 对应 `onChange` / `onSuccess` / `onError` / `onRemove`，default 插槽合并为 `children`；附九语言文档与单测。
