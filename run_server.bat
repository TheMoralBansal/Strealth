@echo off
title STREALTh Local Web Server
echo ========================================================
echo Starting STREALTh Web Server at http://localhost:8080/
echo Press Ctrl+C to stop the server anytime.
echo ========================================================
powershell -ExecutionPolicy Bypass -Command "& { Add-Type -AssemblyName System.Web; \ = 'http://localhost:8080/'; \ = New-Object System.Net.HttpListener; \.Prefixes.Add(\); \.Start(); Start-Process 'http://localhost:8080/'; Write-Host 'Server running at' \; while (\.IsListening) { \ = \.GetContext(); \ = \.Request.Url.LocalPath; if (\ -eq '/') { \ = '/index.html' }; \ = Join-Path (Get-Location) (\.TrimStart('/').Replace('/', [IO.Path]::DirectorySeparatorChar)); if (Test-Path \ -PathType Leaf) { \ = [IO.File]::ReadAllBytes(\); \ = [IO.Path]::GetExtension(\).ToLower(); \ = 'text/plain'; switch (\) { '.html' { \ = 'text/html; charset=utf-8' }; '.js' { \ = 'application/javascript; charset=utf-8' }; '.css' { \ = 'text/css; charset=utf-8' }; '.json' { \ = 'application/json' }; '.svg' { \ = 'image/svg+xml' }; '.png' { \ = 'image/png' }; '.ico' { \ = 'image/x-icon' } }; \.Response.ContentType = \; \.Response.ContentLength64 = \.Length; \.Response.OutputStream.Write(\, 0, \.Length) } else { \.Response.StatusCode = 404; \ = [Text.Encoding]::UTF8.GetBytes('404 Not Found'); \.Response.OutputStream.Write(\, 0, \.Length) }; \.Response.Close() } }"
pause
