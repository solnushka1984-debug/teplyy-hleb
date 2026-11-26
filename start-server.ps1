# =====================================================================
#  Локальный сервер для этого сайта. Бесплатно, без установки программ.
#  Нужен, чтобы: (1) открыть сайт по адресу http://localhost:8080,
#  (2) чтобы заявки надёжно сохранялись (в браузере), (3) посмотреть сайт
#      с телефона в той же wifi-сети (ключ -Lan, запуск от администратора).
#
#  Как запустить: двойной щелчок по start-site.bat
#  Остановить: Ctrl+C в окне или просто закрыть окно.
# =====================================================================

param(
  [int]$Port = 8080,
  [switch]$Lan          # -Lan = доступ по сети (запускать от администратора)
)

$ErrorActionPreference = "Stop"
$root = Split-Path -Parent $MyInvocation.MyCommand.Path

$listener = New-Object System.Net.HttpListener

if ($Lan) {
  # "+" - слушать все адреса; для этого нужны права администратора
  $listener.Prefixes.Add("http://+:$Port/")
} else {
  $listener.Prefixes.Add("http://localhost:$Port/")
  $listener.Prefixes.Add("http://127.0.0.1:$Port/")
}

try {
  $listener.Start()
} catch {
  Write-Host ""
  Write-Host "Не удалось запустить сервер: $($_.Exception.Message)" -ForegroundColor Red
  Write-Host "Что попробовать:" -ForegroundColor Yellow
  Write-Host "  1) закрыть другие окна этого сервера (другой порт: -Port 8081)"
  Write-Host "  2) для -Lan запускать PowerShell от имени администратора"
  Write-Host "  3) самый простой вариант - просто открыть index.html двойным щелчком"
  Write-Host ""
  Start-Sleep -Seconds 20
  exit 1
}

$ips = @()
if ($Lan) {
  $ips = Get-NetIPAddress -AddressFamily IPv4 -ErrorAction SilentlyContinue |
         Where-Object { $_.IPAddress -notlike "127.*" -and $_.IPAddress -notlike "169.*" } |
         Select-Object -ExpandProperty IPAddress
}

Write-Host ""
Write-Host "  САЙТ РАБОТАЕТ:  http://localhost:$Port/index.html" -ForegroundColor Green
foreach ($ip in $ips) {
  Write-Host "  С ТЕЛЕФОНА:     http://${ip}:$Port/index.html   (телефон и компьютер - в одной wifi-сети)" -ForegroundColor Cyan
}
Write-Host "  Остановить:     Ctrl+C" -ForegroundColor DarkGray
Write-Host ""

$types = @{
  ".html" = "text/html; charset=utf-8";  ".css"  = "text/css; charset=utf-8"
  ".js"   = "text/javascript; charset=utf-8"; ".json" = "application/json; charset=utf-8"
  ".txt"  = "text/plain; charset=utf-8"; ".md"   = "text/plain; charset=utf-8"
  ".jpg"  = "image/jpeg"; ".jpeg" = "image/jpeg"; ".png" = "image/png"
  ".svg"  = "image/svg+xml"; ".ico" = "image/x-icon"; ".webp" = "image/webp"
}

while ($listener.IsListening) {
  try {
    $ctx    = $listener.GetContext()
    $rel    = ($ctx.Request.Url.LocalPath -replace '^/+', '') -replace '%20', ' '
    if ([string]::IsNullOrWhiteSpace($rel)) { $rel = "index.html" }
    $file   = Join-Path $root ($rel -replace '/', '\')
    $full   = [IO.Path]::GetFullPath($file)

    # защита: отдаём файлы ТОЛЬКО из папки проекта
    if (-not $full.StartsWith($root, [StringComparison]::OrdinalIgnoreCase)) {
      $ctx.Response.StatusCode = 403
      $ctx.Response.Close()
      continue
    }

    if (Test-Path $full -PathType Leaf) {
      $bytes  = [IO.File]::ReadAllBytes($full)
      $ext    = [IO.Path]::GetExtension($full).ToLower()
      $type   = if ($types.ContainsKey($ext)) { $types[$ext] } else { "application/octet-stream" }
      $ctx.Response.ContentType = $type
      $ctx.Response.ContentLength64 = $bytes.Length
      $ctx.Response.OutputStream.Write($bytes, 0, $bytes.Length)
    } else {
      $ctx.Response.StatusCode = 404
      $msg = [Text.Encoding]::UTF8.GetBytes("Нет файла: $rel")
      $ctx.Response.OutputStream.Write($msg, 0, $msg.Length)
    }
    $ctx.Response.Close()
  } catch {
    # одно соединение упало - сервер продолжает работать
  }
}

$listener.Close()
