# GeoLab - 高中地理知识系统

<p align="center">
  <img src="frontend/public/favicon.svg" alt="GeoLab Logo" width="120" height="120">
</p>

<p align="center">
  <strong>交互式高中地理知识学习平台</strong>
</p>

<p align="center">
  <a href="#功能特性">功能特性</a> •
  <a href="#技术栈">技术栈</a> •
  <a href="#快速开始">快速开始</a> •
  <a href="#项目结构">项目结构</a> •
  <a href="#how-we-use-edge">边缘计算</a>
</p>

---

## 项目简介

GeoLab 是一个基于阿里云 ESA Pages 边缘计算平台构建的高中地理知识学习系统。通过交互式动态演示，让地理学习更加直观、有趣。系统收录人教版高中地理必修一、必修二及选择性必修的知识点。

### 声明

本项目由[阿里云ESA](https://www.aliyun.com/product/esa)提供加速、计算和保护

![阿里云ESA](https://img.alicdn.com/imgextra/i3/O1CN01H1UU3i1Cti9lYtFrs_!!6000000000139-2-tps-7534-844.png)

## 功能特性

### 🌍 完整知识体系
- **必修一（自然地理）**：地球运动、大气环流、水循环、地表形态
- **必修二（人文地理）**：人口、城市、农业、工业、交通
- **选择性必修**：自然地理深化、区域发展、资源环境与安全

### 🎮 交互式演示
知识点页面提供配套演示，例如：
- 地球自转公转动画
- 三圈环流可视化
- 水循环过程演示
- 板块运动模拟
- 城市功能分区交互
- 人口增长模式对比
- 更多...

### 千问辅导
- 在设置中填写自己的百炼 API Key，可选择地域、填写模型 ID、测试连接和清除密钥。
- 在知识点页面打开「千问辅导」即可提问。边缘函数根据知识点 ID 检索项目自带的标题、描述和关键词，并带上近期对话供模型理解追问。
- 密钥存放在当前浏览器标签页的会话存储中。旧版保存在本地存储中的密钥首次使用时会迁移至会话存储。

### 🎨 现代化设计
- 深色/浅色主题切换
- 地理蓝绿色调设计
- 响应式布局，完美适配移动端
- 流畅的动画效果

## 技术栈

### 前端
- **React 18** - 用户界面框架
- **TypeScript** - 类型安全
- **Vite** - 构建工具
- **TailwindCSS** - 样式框架
- **Framer Motion** - 动画库
- **Recharts** - 图表库
- **Zustand** - 状态管理
- **React Router** - 路由管理

### 边缘计算
- **阿里云 ESA Pages** - 边缘部署平台
- **Edge Functions** - 边缘函数
- **通义千问 API** - AI 能力

## 快速开始

推荐使用 Node.js 22.x。在仓库根目录执行以下命令。

```bash
npm ci --prefix frontend
npm run dev --prefix frontend
```

打开终端显示的本地地址。Vite 开发服务和预览服务均接入了与 ESA 共用的 API 处理代码。知识点浏览和交互演示可直接使用，千问辅导需要可调用所选模型的[阿里云百炼 API Key](https://help.aliyun.com/zh/model-studio/get-api-key)。

### 部署到 ESA Pages

在 ESA 控制台打开「边缘计算和 AI → 函数和 Pages」，导入 `1195214305/GeoLab` 仓库，然后使用以下配置。如果已经部署过 GeoLab，可以在原项目中重新构建 `main`。

| 配置 | 填写内容 |
| --- | --- |
| 项目名称 | `geolab`，已有项目使用原名称 |
| 生产分支 | `main` |
| 非生产分支构建 | 关闭 |
| 根目录 | `/` |
| 安装命令 | `npm ci --prefix frontend` |
| 构建命令 | `npm run build --prefix frontend` |
| 静态资源目录 | `./frontend/dist` |
| 函数文件路径 | `./functions/index.ts` |
| Node.js 版本 | `22.x` |
| 环境变量 | 留空，在网站设置中填写个人 API Key |

仓库根目录的 `esa.jsonc` 已声明安装、构建、函数入口和静态资源路径。部署后，先检查 `GET /api/health` 是否返回 `{"status":"ok"}`，再用自己的百炼 API Key 测试连接，并从知识点页面发送一次问题。健康检查只确认边缘入口能响应。

参考[通过导入 GitHub 仓库创建 Pages](https://help.aliyun.com/zh/edge-security-acceleration/esa/user-guide/connect-pages-to-github)和[Pages 构建与路由](https://help.aliyun.com/zh/edge-security-acceleration/esa/user-guide/build-pages)。

## 项目结构

```text
├── frontend/
│   ├── src/components/simulations/   # 交互演示
│   ├── src/components/KnowledgeTutor.tsx
│   ├── src/data/knowledge.ts        # 页面和边缘函数共用的知识点目录
│   ├── src/pages/SettingsPage.tsx
│   └── vite.config.ts              # 本地开发与预览
├── functions/
│   ├── index.ts                    # ESA Pages API 与静态资源路由
│   └── ai/tutor.ts                 # 组装上下文并请求千问
├── esa.jsonc
└── LICENSE
```

## How We Use Edge

ESA Pages 托管前端静态文件，并支持直接打开知识点等 SPA 路由。连接测试、正式问答和健康检查由同源的边缘入口处理，部署时无需为 API 另外维护服务器。

- `POST /api/ai/tutor` 校验请求和知识点 ID，根据设置选择官方百炼地域。连接测试向所选模型发出短请求，正式问答根据项目知识点目录补充上下文。
- `GET /api/health` 用于确认边缘入口和路由生效。
- 百炼 API Key 通过 Authorization 请求头传递。应用代码不会记录密钥或对话，接口响应使用 `Cache-Control: no-store`，调用失败时显示对应的鉴权、配额、模型或网络错误。

## 创意性

1. **交互式学习**：让学生通过演示观察地理过程
2. **AI 辅导助手**：随时解答学习疑问，提供个性化学习支持
3. **分主题学习**：按自然地理、人文地理与选择性必修组织内容

## 应用价值

1. **教育辅助**：帮助高中生更好地理解地理知识
2. **教师工具**：可用于课堂演示和教学辅助
3. **自主学习**：支持学生课后自主复习和探索

## 技术深度

1. **复杂动画系统**：使用 SVG + Framer Motion 实现流畅的地理演示动画
2. **响应式设计**：完美适配各种设备尺寸
3. **边缘计算架构**：充分利用 ESA Pages 的边缘能力
4. **AI 集成**：无缝集成通义千问大模型

## 许可证

[MIT License](LICENSE)

## 作者

GeoLab Team

---

<p align="center">
  Made with ❤️ for Geography Education
</p>
