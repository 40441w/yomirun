# Yomirun - 日语阅读学习应用

一个帮助学习日语的阅读辅助工具，支持文本分析、词汇翻译、语法解释和 JLPT 级别标注。

## 功能特性

- 📝 **文本导入**: 支持直接输入、TXT 文件上传、网页文章导入
- 🤖 **AI 分析**: 使用 LLM (Gemini/OpenAI/DeepSeek) 进行智能分析
- 📚 **词汇翻译**: 自动识别并翻译日语词汇，标注 JLPT 级别
- 📖 **语法解释**: 详细的语法结构分析和解释
- 🔊 **文本朗读**: 支持日语 TTS 朗读
- 💾 **保存功能**: 保存重要词汇和语法点，支持导出
- 🌐 **多语言**: 支持翻译为中文、英文、韩文等
- 🎯 **JLPT 过滤**: 按 N1-N5 级别过滤显示词汇

## 本地运行

**前置要求**: Node.js 18+

1. 安装依赖:
   ```bash
   npm install
   ```

2. 配置 API Key:
   - 复制 `.env.example` 为 `.env.local`
   - 设置你的 Gemini API Key:
     ```
     VITE_GEMINI_API_KEY=your_api_key_here
     ```

3. 启动开发服务器:
   ```bash
   npm run dev
   ```

4. 在浏览器中打开 `http://localhost:3000`

## 部署到 Cloudflare Pages

详细部署步骤请参考 [DEPLOY.md](DEPLOY.md)

快速步骤:
1. 推送代码到 GitHub
2. 登录 [Cloudflare Dashboard](https://dash.cloudflare.com/)
3. 创建 Pages 项目并连接 GitHub 仓库
4. 配置构建设置:
   - 构建命令: `npm run build`
   - 输出目录: `dist`
5. 添加环境变量 `VITE_GEMINI_API_KEY`
6. 部署完成

## 使用说明

### 导入文本
- **直接输入**: 在文本框中输入或粘贴日语文本
- **TXT 文件**: 点击"Import TXT"上传文本文件
- **网页文章**: 点击"Import from URL"输入网页地址

### 分析文本
1. 点击"Analyze"按钮分析整段文本
2. 或者选中特定文本进行局部分析
3. 查看右侧面板的翻译、词汇和语法解释

### 保存和管理
- 点击词汇或语法卡片上的"Save"按钮保存
- 在左侧边栏查看已保存的内容
- 点击"Export Saved Items"导出为 JSON 文件

### LLM 配置
点击设置按钮配置 LLM 提供商:
- **Gemini**: 默认选项，需要 Gemini API Key
- **OpenAI**: 支持 OpenAI API 和兼容接口
- **DeepSeek**: 预配置的 DeepSeek API 设置

## 技术栈

- **前端框架**: React 18 + TypeScript
- **构建工具**: Vite
- **样式**: Tailwind CSS
- **AI 集成**: Google Generative AI SDK, OpenAI SDK
- **状态管理**: React Hooks + localStorage

## 项目结构

```
src/
├── components/
│   ├── Reader.tsx          # 主阅读界面
│   ├── DetailPane.tsx      # 分析结果面板
│   ├── Sidebar.tsx         # 侧边栏
│   └── SettingsModal.tsx   # 设置模态框
├── App.tsx                 # 根组件
└── main.tsx               # 入口文件
```

## 开发

```bash
# 开发模式
npm run dev

# 构建生产版本
npm run build

# 预览生产构建
npm run preview

# 类型检查
npm run type-check
```

## License

MIT

## 相关链接

- [AI Studio App](https://ai.studio/apps/5525040b-38b5-4526-a2c5-1f3f48cd94b8)
- [部署指南](DEPLOY.md)
- [项目文档](CLAUDE.md)
