# GitHub / Vercel 上线流程

下面这套流程适合当前项目。

## 1. 创建 GitHub 仓库

在 GitHub 新建一个空仓库，例如：

`cet6-vocab-app`

不要勾选自动生成 README，因为本地项目已经有了。

## 2. 连接本地仓库和 GitHub

在项目目录执行：

```bash
git remote add origin https://github.com/你的用户名/cet6-vocab-app.git
git add .
git commit -m "Initial deploy-ready version"
git push -u origin main
```

## 3. 创建 Neon 数据库

在 Neon 控制台新建一个 Postgres 数据库，然后复制：

- `DATABASE_URL`
- `DIRECT_URL`

## 4. 在 Vercel 导入 GitHub 仓库

登录 Vercel 后，导入刚才的 GitHub 仓库。

## 5. 在 Vercel 设置环境变量

填入下面四项：

```env
PRISMA_TARGET=postgres
DATABASE_URL=你的 DATABASE_URL
DIRECT_URL=你的 DIRECT_URL
AUTH_SECRET=你的长随机字符串
```

## 6. 本地初始化远程数据库

把本地 `.env` 临时改成远程数据库配置，然后运行：

```bash
npm run db:generate
npm run db:push
npm run db:seed
```

这一步会：

- 生成 Postgres 对应的 Prisma Client
- 在远程数据库建表
- 把六级词库导入远程数据库

## 7. 回到 Vercel 重新部署

数据库初始化后，在 Vercel 重新部署一次即可。

## 8. 可选的本地辅助命令

```bash
npm run vercel:login
npm run vercel:link
npm run vercel:pull
npm run vercel:deploy
npm run vercel:prod
```

## 9. 本地双击部署辅助脚本

可直接使用：

- [deploy-vercel.bat](C:\Users\admin\Documents\cet6-vocab-app\deploy-vercel.bat)
- [deploy-vercel-prod.bat](C:\Users\admin\Documents\cet6-vocab-app\deploy-vercel-prod.bat)
