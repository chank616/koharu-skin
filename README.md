<div align="center">

<img src="docs/koharu-chibi.png" alt="Q版海凪小春" height="180" />

# 🎣 Koharu Skin 🌸

**给 Minecraft 的小伙伴们开一间海边衣柜，收藏喜欢的皮肤和披风。**

[![PHP](https://img.shields.io/badge/PHP-8.5%2B-f9d5e5?style=flat-square)](composer.json)
[![Laravel](https://img.shields.io/badge/Laravel-13-ffd6a5?style=flat-square)](composer.json)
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

先准备 PHP 8.5、Composer 和 Bun 1.4.4。用 `php -m` 查看 PHP CLI 已加载的扩展。

**必需扩展**

- 基础运行需要 `ctype`、`dom`、`fileinfo`、`filter`、`gd`、`hash`、`iconv`、`json`、`libxml`、`mbstring`、`openssl`、`pcre`、`pdo`、`session`、`sodium`、`tokenizer`、`xml`、`zip`，以及对应的数据库驱动（MySQL 用 `pdo_mysql`）。
- 下方的 `composer install` 默认安装开发依赖，还需要 `phar` 和 `xmlwriter`。

**可选扩展**

- 使用 Octane + Swoole 常驻运行时，需启用 `swoole`、`pcntl` 和 `posix`。
- 使用 Redis 会话时，需启用 `redis`。
- 推荐启用 `OPcache` 加速 PHP 执行，启用 `curl` 处理外部 HTTP 请求。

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

## 常驻运行与性能对比

默认的开发服务不需要 Swoole。如果想用 Laravel Octane 常驻运行，先为 **PHP CLI** 安装 Swoole 扩展，在站点安装完成后执行以下命令。

```bash
php --ri swoole
php -d opcache.enable_cli=1 artisan octane:start --server=swoole --task-workers=1 --host=127.0.0.1 --port=8000
```

生产环境可让 Nginx 转发动态请求，由进程管理器托管 Octane。更新 PHP 代码或插件后执行 `php artisan octane:reload`，更改进程环境变量后重启服务。

### Benchmark

同一份 Koharu Skin 代码，切换 PHP 运行方式。在这次混合只读测试里，**32 并发时，Octane 每秒处理 662 次请求，约为开启 OPcache 的 PHP-FPM 的 5.45 倍**。P95 表示 95% 的请求在该时间内完成，数值越低越好。

| 并发 | PHP-FPM + OPcache（请求/秒） | Octane + Swoole（请求/秒） | 吞吐量倍数 | FPM P95 | Octane P95 |
| ---: | ---: | ---: | ---: | ---: | ---: |
| 8 | 176.62 | 728.47 | 4.12× | 59 ms | 88 ms |
| 32 | 121.55 | 662.14 | 5.45× | 413 ms | 290 ms |
| 64 | 43.94 | 247.18 | 5.63× | 1,571 ms | 1,001 ms |

8 并发时，Octane 的吞吐量更高，但最慢的那部分请求耗时更长。并发升到 64 后，两组吞吐量都下降，Octane 的 P95 也达到约 1 秒。选 Worker 数量时，建议同时看吞吐量和延迟。

<details>
<summary>测试环境与方法</summary>

- 同机隔离副本，8 个逻辑 CPU、约 8 GB 内存，Nginx、PHP 8.5.14、Laravel 13.49、MariaDB 11.8、Octane 2.28、Swoole 6.3。FPM 使用 8 个静态进程，Octane 使用 8 个 HTTP Worker 和 1 个 Task Worker。
- 启用 6 个插件，使用脱敏数据，包含 1,273 个用户、1,236 个角色和 860 条材质记录。文件会话目录位于内存文件系统。
- 两个压测线程轮换请求首页、登录页、皮肤库列表和 Yggdrasil 角色查询。每组预热 2 秒，交替运行 3 轮，每轮 5 秒，各列取中位数。检查 HTTP 状态和响应正文。
- 结果来自短时回环测试，未覆盖登录提交、上传、外部认证和公网延迟。不同插件、会话存储和硬件下的表现会有差异。

</details>

## 会话存储

在 `.env` 中设置会话存储方式和有效期。默认使用文件，空闲 120 分钟后登录状态失效。

```dotenv
SESSION_DRIVER=file
SESSION_LIFETIME=120
```

按上面的命令启动 Octane 后，Swoole 的 Task Worker 每 5 分钟清理一次过期会话文件。

如需使用 Redis，安装 PHP Redis 扩展，将 `SESSION_DRIVER` 设为 `redis`，填写 `REDIS_HOST`、`REDIS_PORT` 和 `REDIS_PASSWORD`。Redis 会按会话有效期自动清理过期数据。

## 🧰 小春的工作台

前端依赖安装、开发、构建和测试统一使用 Bun。开发时，保留 PHP 服务，另开一个终端运行 `bun run dev`。Vite 使用 `http://localhost:8080` 提供热更新，请从 PHP 站点访问页面。停止开发后，运行 `bun run build` 让 Twig 重新引用生产资源。构建会刷新 `public/app/`，请勿在其中存放自定义文件。

修改前端后，运行 `bun run format` 统一格式，再运行 `bun run check`。它会依次执行 ESLint、Prettier 格式检查、TypeScript 类型检查、Vitest 测试、生产构建和插件测试。单独运行前端测试用 `bun run test`。单独运行插件测试前，先执行 `bun run build`，再执行 `bun run test:plugins`。

插件可以通过钩子注入脚本。主站和插件共用 React 19，挂载组件请用 `window.ReactDOM.createRoot(element).render(component)`。Octane 会复用进程，请在每次请求中获取当前用户，避免把用户信息保存在静态变量中。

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
