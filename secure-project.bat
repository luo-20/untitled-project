@echo off
setlocal enabledelayedexpansion

echo 🛡️ 正在为项目 E:\实习\untitled 进行安全加固...
echo.

:: 备份原始文件
if not exist "backup" mkdir backup

for %%f in (vite.config.ts index.html env.d.ts package.json) do (
    if exist "%%f" (
        copy "%%f" "backup\%%f.bak" >nul
        echo ✅ 已备份: %%f
    )
)

:: 替换 vite.config.ts
(
echo import { defineConfig } from 'vite'
echo import vue from '@vitejs/plugin-vue'
echo.
echo export default defineConfig({
echo   server: {
echo     https: true,
echo     host: 'localhost',
echo     port: 5173,
echo   },
echo   plugins: [vue()],
echo   build: {
echo     minify: 'terser',
echo     terserOptions: {
echo       compress: {
echo         drop_console: true,
echo         drop_debugger: true,
echo       },
echo     },
echo   },
echo })
) > "vite.config.ts"

echo ✅ 已更新: vite.config.ts

:: 替换 index.html
(
echo ^<!DOCTYPE html^>
echo ^<html lang="en"^>
echo ^<head^>
echo   ^<meta charset="UTF-8" /^>
echo   ^<meta name="viewport" content="width=device-width, initial-scale=1.0" /^>
echo   ^<title>Vite App</title^>
echo   ^<!-- 添加 CSP 头部防止 XSS --^>
echo   ^<meta http-equiv="Content-Security-Policy" content="
echo     default-src 'self';
echo     script-src 'self' 'unsafe-inline';
echo     style-src 'self' 'unsafe-inline';
echo     img-src 'self' data:;
echo     connect-src 'self' https://your-api-domain.com;
echo     font-src 'self';
echo     object-src 'none';
echo   "^>
echo ^</head^>
echo ^<body^>
echo   ^<div id="app"^>^</div^>
echo   ^<script type="module" src="/src/main.ts"^>^</script^>
echo ^</body^>
echo ^</html^>
) > "index.html"

echo ✅ 已更新: index.html

:: 替换 env.d.ts
(
echo /// ^<reference types="vite/client" /^>
echo.
echo declare namespace NodeJS {
echo   interface ProcessEnv {
echo     NODE_ENV: string;
echo     VITE_API_BASE_URL: string; // 前端可访问的 API 地址
echo     VITE_APP_TITLE?: string;
echo   }
echo }
) > "env.d.ts"

echo ✅ 已更新: env.d.ts

:: 替换 package.json
(
echo {
echo   "name": "untitled",
echo   "version": "0.0.0",
echo   "scripts": {
echo     "dev": "vite",
echo     "build": "rimraf dist && vite build",
echo     "prebuild": "node scripts/clean-secrets.js",
echo     "preview": "vite preview"
echo   },
echo   "dependencies": {
echo     "vue": "^3.4.0",
echo     "@vitejs/plugin-vue": "^4.5.0"
echo   },
echo   "devDependencies": {
echo     "vite": "^5.0.0",
echo     "typescript": "^5.0.0"
echo   }
echo }
) > "package.json"

echo ✅ 已更新: package.json

:: 创建 clean-secrets.js
if not exist "scripts" mkdir scripts
(
echo const fs = require('fs');
echo const path = require('path');
echo.
echo const files = [
echo   'src/config.ts',
echo   'src/utils/api.ts',
echo   'tests/unit/mock-data.ts'
echo ];
echo.
echo files.forEach(file => {
echo   if (fs.existsSync(file)) {
echo     let content = fs.readFileSync(file, 'utf8');
echo     content = content.replace(/(password|key|token|secret)\\s*:\\s*['\"].*?['\"]|['\"].*?['\"]\\s*(password|key|token|secret)/gi, '$1: \"REDACTED\"');
echo     fs.writeFileSync(file, content, 'utf8');
echo     console.log(`Cleaned sensitive data in ${file}`);
echo   }
echo });
) > "scripts\clean-secrets.js"

echo ✅ 已创建: scripts\clean-secrets.js

:: 搜索并清理密码泄露
echo.
echo 🔍 正在扫描潜在密码泄露...
for /r %%f in (*.ts *.js) do (
    findstr /i "password key token secret" "%%f" >nul && (
        echo ⚠️ 发现敏感关键词: %%f
        powershell -Command "Get-Content '%%f' | Select-String -Pattern '(password|key|token|secret)' -AllMatches | ForEach-Object { $_.Line }"
    )
)

echo.
echo 🎯 安全加固已完成！
echo.
echo 💡 建议：
echo   1. 运行 npm install 安装依赖
echo   2. 运行 npm run dev 启动开发服务器
echo   3. 运行 npm run build 构建生产版本
echo.
echo 📁 原始文件已备份至 backup/ 目录，如需恢复请复制 .bak 文件
echo.

pause
