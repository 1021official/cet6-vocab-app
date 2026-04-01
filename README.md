# CET-6 Word Flow

一个帮助用户按六级考试词频顺序分单元记忆单词的全栈网站，支持：

- 邮箱密码登录
- 单元化学习
- 回顾自测
- 错题本
- 单词与例句朗读
- 用户进度持久化

## 技术栈

- Next.js 16
- React 19
- TypeScript
- Tailwind CSS 4
- Prisma
- Auth.js

## 本地开发

本项目本地默认使用 SQLite。

1. 复制环境变量模板并创建 `.env`
2. 使用本地 SQLite 配置
3. 生成 Prisma Client
4. 执行数据库建表
5. 导入词库
6. 启动开发服务器

示例：

```bash
copy .env.example .env
```

将 `.env` 改成：

```env
PRISMA_TARGET="sqlite"
DATABASE_URL="file:./prisma/dev.db"
AUTH_SECRET="replace-with-a-long-random-secret"
```

然后运行：

```bash
npm install
npm run db:generate
npm run db:push
npm run db:seed
npm run dev
```

本地打开：

[http://localhost:3000](http://localhost:3000)

## Vercel 公网部署

本项目已经支持按环境自动切换 Prisma schema：

- 本地 SQLite：`prisma/schema.prisma`
- Vercel / Postgres：`prisma/schema.postgres.prisma`

也就是说：

- 本地开发继续用 SQLite
- 上 Vercel 时改用远程 Postgres / Neon

### 推荐部署组合

- 前端与服务端：Vercel
- 数据库：Neon Postgres

### 1. 准备数据库

先在 Neon 创建一个数据库，然后拿到两条连接串：

- `DATABASE_URL`
- `DIRECT_URL`

### 2. 在 Vercel 配置环境变量

在 Vercel 项目设置中添加：

```env
PRISMA_TARGET=postgres
DATABASE_URL=postgresql://USER:PASSWORD@HOST/DB?sslmode=require
DIRECT_URL=postgresql://USER:PASSWORD@HOST/DB?sslmode=require
AUTH_SECRET=your-long-random-secret
```

### 3. 首次切换到远程 Postgres 时，先重新生成 Prisma Client

无论你是在本地连远程数据库，还是准备把同一份代码部署到 Vercel，切换到 `PRISMA_TARGET=postgres` 后都先执行：

```bash
npm run db:generate
```

### 4. 部署到 Vercel

把项目推到 GitHub 后，在 Vercel 导入该仓库即可。

构建时项目会自动执行：

- `postinstall`
- `next build`

其中 `postinstall` 会运行：

```bash
node scripts/prisma-command.mjs generate
```

并根据 `PRISMA_TARGET=postgres` 自动使用 Postgres schema。

### 5. 初始化远程数据库

首次部署前，需要把表结构推到远程数据库：

```bash
npm run db:push
```

然后导入词库：

```bash
npm run db:seed
```

注意：

- 这两步应在你本地终端执行
- 执行时请确保本地 `.env` 使用的是远程 Postgres 连接串

### 6. 重新触发一次部署

数据库初始化完成后，在 Vercel 重新部署一次，网站即可正常使用。

## 常用命令

```bash
npm run dev
npm run build
npm run lint
npm run db:generate
npm run db:push
npm run db:deploy
npm run db:seed
npm run import:vocab
```

## 局域网启动

如果你想在同一局域网内给其他人使用，可以直接双击：

[start-lan.bat](C:\Users\admin\Documents\cet6-vocab-app\start-lan.bat)

桌面快捷入口：

[六级词汇网站-一键启动.bat](C:\Users\admin\Desktop\六级词汇网站-一键启动.bat)

## 说明

- 当前认证使用 Auth.js 的 Credentials 登录方案
- 会话策略使用 JWT，不依赖数据库 session
- 正式公网部署更推荐 Postgres，而不是继续直接使用本地 SQLite 文件
