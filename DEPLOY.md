# 部署到 Cloudflare Pages

## 前置准备

1. 注册 [Cloudflare](https://dash.cloudflare.com/) 账号（免费）
2. 获取 [Gemini API Key](https://aistudio.google.com/app/apikey)（免费）
3. 将代码推送到 GitHub 仓库

## 部署步骤

### 方法一：通过 Cloudflare Dashboard（推荐）

1. **连接 GitHub 仓库**
   - 登录 [Cloudflare Dashboard](https://dash.cloudflare.com/)
   - 进入 `Workers & Pages` → `Create application` → `Pages` → `Connect to Git`
   - 授权并选择你的 GitHub 仓库

2. **配置构建设置**
   ```
   项目名称: yomirun（或自定义）
   生产分支: main
   构建命令: npm run build
   构建输出目录: dist
   ```

3. **添加环境变量**
   - 在 `Settings` → `Environment variables` 中添加：
   ```
   GEMINI_API_KEY = 你的Gemini API密钥
   ```

4. **部署**
   - 点击 `Save and Deploy`
   - 等待构建完成（约1-2分钟）
   - 获得部署URL：`https://yomirun.pages.dev`

### 方法二：使用 Wrangler CLI

1. **安装 Wrangler**
   ```bash
   npm install -g wrangler
   ```

2. **登录 Cloudflare**
   ```bash
   wrangler login
   ```

3. **创建 .env.production 文件**
   ```bash
   echo "GEMINI_API_KEY=你的API密钥" > .env.production
   ```

4. **构建并部署**
   ```bash
   npm run build
   wrangler pages deploy dist --project-name=yomirun
   ```

## 自动部署

推送到 GitHub 后，Cloudflare Pages 会自动：
- 检测到新提交
- 运行构建命令
- 部署到生产环境
- 每个 PR 都会生成预览环境

## 自定义域名（可选）

1. 在 Cloudflare Pages 项目中进入 `Custom domains`
2. 添加你的域名（如 `yomirun.com`）
3. 按照提示配置 DNS 记录
4. 自动获得免费 SSL 证书

## 手机访问

部署完成后：
1. 手机浏览器访问 `https://yomirun.pages.dev`
2. 点击浏览器菜单 → `添加到主屏幕`
3. 应用会像原生 App 一样运行

## 注意事项

- **API 密钥安全**：Gemini API Key 会被编译到前端代码中，建议：
  - 在 Google AI Studio 中限制 API Key 的使用域名
  - 或者使用 OpenAI/DeepSeek 等支持后端调用的方案
  
- **数据存储**：当前使用 localStorage，数据仅保存在本地浏览器
  - PC 和手机的数据不会自动同步
  - 清除浏览器数据会丢失所有内容
  - 建议定期导出备份（功能待实现）

## 更新应用

推送新代码到 GitHub，Cloudflare 会自动重新部署。手机端刷新页面即可获取最新版本。
