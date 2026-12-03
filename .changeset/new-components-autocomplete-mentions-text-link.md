---
'@lh-ui/react': minor
---

# 新增四个组件：AutoComplete / Mentions / Text / Link

- **LhLink**：文字超链接（类型 / 下划线三态 / 禁用拦截 / 前后置图标 / 原生锚点属性透传）
- **LhText**：排版文本（h1~h6 / p / caption 八级 + 语义色 + strong/italic/underline/mark/code + 单行与多行省略 + copyable 剪贴板降级）
- **LhAutoComplete**：输入补全（combobox 语义 / 过滤定制 / trigger 聚焦态 / clearable / 键盘导航 / FormItem 校验接入）
- **LhMentions**：@ 提及（光标上下文识别、邮箱伪前缀排除、CJK 不误判、选中写回 + 光标重置）
- 共享层（@lh-ui/share）同步新增四处 core 纯函数 + BEM 样式 + 十语言词条 + core 单测
- 4 份组件 spec（46 例）、registry 名单 55→59、docs 页 + 4 组 demo、九语言文档镜像、changeset
