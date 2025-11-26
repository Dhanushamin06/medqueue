@echo off
setlocal enabledelayedexpansion
set NODE_ENV=development
call npx tsx server/index-dev.ts
