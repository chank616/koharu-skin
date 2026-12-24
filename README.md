<div align="center">

<img src="docs/koharu-chibi.png" alt="Q版海凪小春" height="180" />

# 🎣 Koharu Skin 🌸

**给 Minecraft 的小伙伴们开一间海边衣柜，收藏喜欢的皮肤和披风。**

[![PHP](https://img.shields.io/badge/PHP-8.0.2%2B-f9d5e5?style=flat-square)](composer.json)
[![Laravel](https://img.shields.io/badge/Laravel-8-ffd6a5?style=flat-square)](composer.json)
[![React](https://img.shields.io/badge/React-19-d0f4de?style=flat-square)](package.json)
[![Blessing Skin](https://img.shields.io/badge/Blessing%20Skin-6.0.2-cadcf8?style=flat-square)](https://github.com/bs-community/blessing-skin-server/tree/6.0.2)
[![License](https://img.shields.io/badge/License-MIT-e6dcfa?style=flat-square)](LICENSE)

_「今天的风也很舒服呢，换上喜欢的皮肤，再一起慢慢出发吧！」_ 🐟✨

</div>

## ☀️ 关于小春

名字取自《女孩的钓鱼慢活》（_Slow Loop_）里的海凪小春。她喜欢和大家一起钓鱼，也喜欢把当天的收获做成一桌热腾腾的饭菜。

在这里，收获可以是一件自己画的披风，也可以是朋友刚分享到皮肤库的雨衣。把它们收进衣柜，给不同的角色各挑一套。下次约好去海边钓鱼，隔着老远就能认出彼此啦。

Koharu Skin 是一款可以自己搭建的 Minecraft 皮肤站，基于 [Blessing Skin Server 6.0.2](https://github.com/bs-community/blessing-skin-server/tree/6.0.2) 独立维护。站长可以在后台管理用户、角色和材质，也可以通过插件接入 Yggdrasil 外置登录。

## 🎣 第一次搭建

先准备 PHP、Composer、Node.js（建议使用 24.11 及以上的 LTS 版本）和 Bun 1.4.4。源码声明的 PHP 最低版本是 8.0.2，扩展要求见 [composer.json](composer.json)。数据库需要对应的 PDO 驱动。

在全新的本地开发目录里，先装好依赖，再给站点生成一把自己的密钥。

```bash
cp .env.example .env
composer install
php artisan key:generate
bun install --frozen-lockfile
```

打开 `.env`，将 `APP_ENV` 设为 `local`，填好独立测试数据库的连接信息。接着构建前端，启动本地服务。

```bash
bun run build
php artisan serve --host=127.0.0.1 --port=8000
```

访问 [本地首页](http://127.0.0.1:8000)，跟着安装向导走完最后几步。使用 Nginx 或 Apache 时，记得把网站根目录指向 `public/`。

> 已经有自己的皮肤站了？先备份数据库、`.env`、插件和材质文件，在独立副本里试跑。上面的初始化步骤只适合新站。

## 会话存储

默认使用文件会话，`.env` 中的 `SESSION_LIFETIME=120` 表示空闲 120 分钟后过期。使用 `SESSION_DRIVER=file` 时，请先让站点运行用户每分钟执行 Laravel 调度器。已有调度器的站点无需重复配置。以下 crontab 示例中的项目路径和 PHP 路径请按实际情况替换。

```cron
* * * * * cd /path/to/koharu-skin && /usr/bin/php artisan schedule:run
```

运行 `php artisan schedule:list` 应能看到每 5 分钟执行的 `session:prune-files`。未启动调度器时，过期会话仍会失效，但旧文件会持续积累。

如需 Redis，安装 PHP Redis 扩展，配置 `REDIS_HOST`、`REDIS_PORT` 和 `REDIS_PASSWORD`，再设 `SESSION_DRIVER=redis`。Redis 按会话有效期自动过期，无需文件清理任务。切换驱动不会迁移登录状态，请预留重新登录的时间。已缓存配置的站点需重新执行 `php artisan config:cache`，使用 Octane 时还需重启服务。

## 🧰 小春的工作台

开发前端时，保留 PHP 服务，另开一个终端运行 `bun run dev`。Vite 使用 `http://localhost:8080` 提供热更新，请从 PHP 站点访问页面。停止开发后，运行 `bun run build` 让 Twig 重新引用生产资源。构建会刷新 `public/app/`，请勿在其中存放自定义文件。

修改前端后，运行 `bun run format` 统一格式，再运行 `bun run check`。它会依次执行 ESLint、Prettier 格式检查、TypeScript 类型检查、Vitest 测试、生产构建和插件兼容性测试。只跑测试时用 `bun run test`。

插件可以继续按 Blessing Skin 6.0.2 的方式注入脚本。页面提供的 `window.React` 和 `window.ReactDOM` 保留 17.0.1 版，站点内部使用 React 19。插件组件请配套使用这两个全局对象，避免跨版本混用组件和渲染器。

| 想做什么 | 从这里开始 |
| --- | --- |
| 调整页面和交互 | [前端源码](resources/assets/src) · [Twig 模板](resources/views) |
| 查看请求怎么处理 | [路由](routes) · [控制器](app/Http/Controllers) |
| 给站点添个小功能 | [插件目录](plugins) · [原版插件开发文档](https://bs-plugin.netlify.app/) |
| 查阅原版功能 | [Blessing Skin 用户手册](https://blessing.netlify.app/) |

## 🌊 谢谢一路同行的大家

这个项目的大部分代码来自原作者 [@printempw](https://printempw.github.io/)、The Blessing Skin Team 和[所有原项目贡献者](https://github.com/bs-community/blessing-skin-server/graphs/contributors)。感谢大家写下的代码、翻译、文档和插件，让我们今天还能在这片海边继续搭建自己的小站。

项目代码沿用 [MIT 许可证](LICENSE)。第三方依赖和插画遵循各自的授权条款。

Copyright (c) 2016-present The Blessing Skin Team

---

<div align="center">

<sub>🐟 鱼竿收好，披风晾干。今天就到这里，明天海边见！</sub>

</div>
