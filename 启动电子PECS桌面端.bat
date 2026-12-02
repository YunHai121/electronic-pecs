@echo off
chcp 65001 >nul
echo 正在启动 声动星河 · 电子PECS 桌面独立客户端...
set "APP_URL=file:///%~dp0web-app/index.html"
set "APP_URL=%APP_URL:\=/%"

where msedge >nul 2>nul
if %errorlevel%==0 (
    start "" msedge --app="%APP_URL%" --window-size=1200,820
    exit /b
)

where chrome >nul 2>nul
if %errorlevel%==0 (
    start "" chrome --app="%APP_URL%" --window-size=1200,820
    exit /b
)

start "" "%~dp0web-app\index.html"
