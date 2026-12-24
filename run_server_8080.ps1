$ErrorActionPreference = 'SilentlyContinue'
[Net.ServicePointManager]::SecurityProtocol = [Net.SecurityProtocolType]::Tls12

$folder = "C:\Users\TheMoralBansal\.gemini\antigravity\scratch\strealth prototype directory"
$configPath = "C:\Users\TheMoralBansal\.gemini\antigravity\scratch\otp_gateway_config.json"
$script:OtpStore = @{}

function Load-GatewayConfig {
    if (Test-Path $configPath) {
        try {
            return (Get-Content -Raw -Path $configPath -Encoding UTF8 | ConvertFrom-Json)
        } catch {}
    }
    return [PSCustomObject]@{
        smsProvider    = "fast2sms"
        fast2smsKey    = ""
        twoFactorKey   = ""
        twilioSid      = ""
        twilioToken    = ""
        twilioFrom     = ""
        emailProvider  = "smtp"
        smtpHost       = "smtp.gmail.com"
        smtpPort       = 587
        smtpUser       = ""
        smtpPass       = ""
        resendKey      = ""
        resendFrom     = ""
    }
}

function Save-GatewayConfig($cfg) {
    $json = $cfg | ConvertTo-Json -Depth 5
    [System.IO.File]::WriteAllText($configPath, $json, [System.Text.Encoding]::UTF8)
}

function Send-JsonResponse($res, $statusCode, $obj) {
    $res.StatusCode = $statusCode
    $res.ContentType = "application/json; charset=utf-8"
    $json = $obj | ConvertTo-Json -Depth 6 -Compress
    $bytes = [System.Text.Encoding]::UTF8.GetBytes($json)
    $res.ContentLength64 = $bytes.Length
    $res.OutputStream.Write($bytes, 0, $bytes.Length)
}

function Read-RequestBody($req) {
    $reader = New-Object System.IO.StreamReader($req.InputStream, $req.ContentEncoding)
    $raw = $reader.ReadToEnd()
    $reader.Close()
    if ([string]::IsNullOrWhiteSpace($raw)) { return $null }
    return ($raw | ConvertFrom-Json)
}

function Normalize-ContactKey($contact, $method) {
    $c = ($contact -as [string]).Trim()
    if ($method -eq "mobile") {
        $digits = ($c -replace '[^0-9]', '')
        if ($digits.Length -ge 10) { $digits = $digits.Substring($digits.Length - 10) }
        return "mobile:+91$digits"
    }
    return "email:" + $c.ToLowerInvariant()
}

function Dispatch-RealSms($cfg, $phoneDigits10, $otpCode) {
    $provider = ($cfg.smsProvider -as [string])
    if ([string]::IsNullOrWhiteSpace($provider)) { $provider = "fast2sms" }

    # Auto-match if user filled another provider key without switching dropdown
    if ($provider -eq "fast2sms" -and [string]::IsNullOrWhiteSpace($cfg.fast2smsKey)) {
        if (-not [string]::IsNullOrWhiteSpace($cfg.twoFactorKey)) { $provider = "2factor" }
        elseif (-not [string]::IsNullOrWhiteSpace($cfg.twilioSid)) { $provider = "twilio" }
    }

    if ($provider -eq "fast2sms" -and -not [string]::IsNullOrWhiteSpace($cfg.fast2smsKey)) {
        try {
            $body = @{
                route   = "q"
                message = "Your STREALTh verification OTP is $otpCode. Valid for 5 minutes."
                numbers = $phoneDigits10
            } | ConvertTo-Json -Compress
            $resp = Invoke-RestMethod -Uri "https://www.fast2sms.com/dev/bulkV2" -Method Post -Headers @{
                "authorization" = $cfg.fast2smsKey.Trim()
                "Content-Type"  = "application/json"
            } -Body $body -TimeoutSec 15
            if ($resp.return -eq $true) {
                return @{ ok = $true; provider = "Fast2SMS"; detail = "SMS sent to +91 $phoneDigits10" }
            }
            return @{ ok = $false; error = ("Fast2SMS rejected: " + ($resp.message -join ", ")) }
        } catch {
            $errMsg = $_.Exception.Message
            try {
                if ($_.Exception.Response) {
                    $sr = New-Object System.IO.StreamReader($_.Exception.Response.GetResponseStream())
                    $rawErr = $sr.ReadToEnd()
                    if ($rawErr) { $errMsg = $rawErr }
                }
            } catch {}
            return @{ ok = $false; error = ("Fast2SMS failed: " + $errMsg) }
        }
    }

    if ($provider -eq "2factor" -and -not [string]::IsNullOrWhiteSpace($cfg.twoFactorKey)) {
        try {
            $key = $cfg.twoFactorKey.Trim()
            $uri = "https://2factor.in/API/V1/$key/SMS/+91$phoneDigits10/$otpCode/STREALTh"
            $resp = Invoke-RestMethod -Uri $uri -Method Get -TimeoutSec 15
            if ($resp.Status -eq "Success") {
                return @{ ok = $true; provider = "2Factor.in"; detail = "SMS sent to +91 $phoneDigits10" }
            }
            return @{ ok = $false; error = ("2Factor error: " + $resp.Details) }
        } catch {
            return @{ ok = $false; error = ("2Factor failed: " + $_.Exception.Message) }
        }
    }

    if ($provider -eq "twilio" -and -not [string]::IsNullOrWhiteSpace($cfg.twilioSid) -and -not [string]::IsNullOrWhiteSpace($cfg.twilioToken) -and -not [string]::IsNullOrWhiteSpace($cfg.twilioFrom)) {
        try {
            $pair = "$($cfg.twilioSid.Trim()):$($cfg.twilioToken.Trim())"
            $b64 = [Convert]::ToBase64String([System.Text.Encoding]::ASCII.GetBytes($pair))
            $uri = "https://api.twilio.com/2010-04-01/Accounts/$($cfg.twilioSid.Trim())/Messages.json"
            $formBody = @{
                To   = "+91$phoneDigits10"
                From = $cfg.twilioFrom.Trim()
                Body = "Your STREALTh verification OTP is $otpCode. Valid for 5 minutes."
            }
            $resp = Invoke-RestMethod -Uri $uri -Method Post -Headers @{ "Authorization" = "Basic $b64" } -Body $formBody -TimeoutSec 15
            if ($resp.sid) {
                return @{ ok = $true; provider = "Twilio"; detail = "SMS sent to +91 $phoneDigits10" }
            }
            return @{ ok = $false; error = "Twilio did not return a message SID." }
        } catch {
            return @{ ok = $false; error = ("Twilio failed: " + $_.Exception.Message) }
        }
    }

    return @{
        ok = $false
        needsConfig = $true
        channel = "mobile"
        error = "Real SMS gateway key not configured. Add Fast2SMS, 2Factor.in, or Twilio API key in Gateway Settings."
    }
}

function Dispatch-RealEmail($cfg, $toEmail, $otpCode) {
    $ep = ($cfg.emailProvider -as [string])
    if ([string]::IsNullOrWhiteSpace($ep)) { $ep = "smtp" }

    if ($ep -eq "resend" -and -not [string]::IsNullOrWhiteSpace($cfg.resendKey)) {
        try {
            $fromAddr = if ([string]::IsNullOrWhiteSpace($cfg.resendFrom)) { "STREALTh <onboarding@resend.dev>" } else { $cfg.resendFrom.Trim() }
            $payload = @{
                from    = $fromAddr
                to      = @($toEmail)
                subject = "Your STREALTh Verification OTP: $otpCode"
                html    = "<div style='font-family:sans-serif;padding:24px;border-radius:12px;border:1px solid #eee'><h2>STREALTh Health ID</h2><p>Your 6-digit verification OTP is:</p><h1 style='letter-spacing:6px;color:#7a1f3d'>$otpCode</h1><p style='color:#666;font-size:12px'>Valid for 5 minutes. Never share this code with anyone.</p></div>"
            } | ConvertTo-Json -Compress
            $resp = Invoke-RestMethod -Uri "https://api.resend.com/emails" -Method Post -Headers @{
                "Authorization" = "Bearer $($cfg.resendKey.Trim())"
                "Content-Type"  = "application/json"
            } -Body $payload -TimeoutSec 15
            if ($resp.id) {
                return @{ ok = $true; provider = "Resend"; detail = "OTP email sent to $toEmail" }
            }
            return @{ ok = $false; error = "Resend API rejected request." }
        } catch {
            return @{ ok = $false; error = ("Resend failed: " + $_.Exception.Message) }
        }
    }

    if (-not [string]::IsNullOrWhiteSpace($cfg.smtpUser) -and -not [string]::IsNullOrWhiteSpace($cfg.smtpPass)) {
        try {
            $hostName = if ([string]::IsNullOrWhiteSpace($cfg.smtpHost)) { "smtp.gmail.com" } else { $cfg.smtpHost.Trim() }
            $portNum = if ($cfg.smtpPort) { [int]$cfg.smtpPort } else { 587 }
            $smtp = New-Object System.Net.Mail.SmtpClient($hostName, $portNum)
            $smtp.EnableSsl = $true
            $smtp.UseDefaultCredentials = $false
            $smtp.Credentials = New-Object System.Net.NetworkCredential($cfg.smtpUser.Trim(), $cfg.smtpPass.Trim())

            $msg = New-Object System.Net.Mail.MailMessage
            $msg.From = New-Object System.Net.Mail.MailAddress($cfg.smtpUser.Trim(), "STREALTh Auth")
            $msg.To.Add($toEmail)
            $msg.Subject = "Your STREALTh Verification OTP"
            $msg.IsBodyHtml = $true
            $msg.Body = "<div style='font-family:Arial,sans-serif;padding:20px;border:1px solid #e6d8dd;border-radius:14px'><h2 style='color:#7a1f3d;margin:0 0 8px'>STREALTh Verification</h2><p style='margin:0 0 12px;color:#333'>Use this OTP to verify your account:</p><div style='font-size:28px;font-weight:800;letter-spacing:8px;color:#5c142c;background:#fdf4f6;padding:12px 18px;border-radius:10px;display:inline-block'>$otpCode</div><p style='margin:14px 0 0;font-size:12px;color:#777'>Expires in 5 minutes.</p></div>"

            $smtp.Send($msg)
            $msg.Dispose()
            $smtp.Dispose()
            return @{ ok = $true; provider = "SMTP ($hostName)"; detail = "OTP email sent to $toEmail" }
        } catch {
            return @{ ok = $false; error = ("SMTP failed: " + $_.Exception.Message) }
        }
    }

    return @{
        ok = $false
        needsConfig = $true
        channel = "email"
        error = "Email SMTP not configured. Add your Gmail + App Password (or Resend API key) in Gateway Settings."
    }
}

$listener = New-Object System.Net.HttpListener
$listener.Prefixes.Add("http://localhost:8080/")

try {
    $listener.Start()
    while ($listener.IsListening) {
        try {
            $context = $listener.GetContext()
            $req = $context.Request
            $res = $context.Response

            $res.Headers.Add("Access-Control-Allow-Origin", "*")
            $res.Headers.Add("Access-Control-Allow-Methods", "GET, POST, OPTIONS")
            $res.Headers.Add("Access-Control-Allow-Headers", "Content-Type")

            if ($req.HttpMethod -eq "OPTIONS") {
                $res.StatusCode = 204
                $res.Close()
                continue
            }

            $localPath = $req.Url.LocalPath.TrimStart('/')

            if ($localPath -eq "api/otp-status" -and $req.HttpMethod -eq "GET") {
                $cfg = Load-GatewayConfig
                $smsConfigured = (
                    ($cfg.smsProvider -eq "fast2sms" -and -not [string]::IsNullOrWhiteSpace($cfg.fast2smsKey)) -or
                    ($cfg.smsProvider -eq "2factor" -and -not [string]::IsNullOrWhiteSpace($cfg.twoFactorKey)) -or
                    ($cfg.smsProvider -eq "twilio" -and -not [string]::IsNullOrWhiteSpace($cfg.twilioSid) -and -not [string]::IsNullOrWhiteSpace($cfg.twilioToken) -and -not [string]::IsNullOrWhiteSpace($cfg.twilioFrom))
                )
                $emailConfigured = (
                    ($cfg.emailProvider -eq "resend" -and -not [string]::IsNullOrWhiteSpace($cfg.resendKey)) -or
                    (-not [string]::IsNullOrWhiteSpace($cfg.smtpUser) -and -not [string]::IsNullOrWhiteSpace($cfg.smtpPass))
                )
                Send-JsonResponse $res 200 @{
                    ok = $true
                    smsProvider = $cfg.smsProvider
                    smsConfigured = [bool]$smsConfigured
                    emailProvider = $cfg.emailProvider
                    emailConfigured = [bool]$emailConfigured
                    smtpHost = $cfg.smtpHost
                    smtpPort = $cfg.smtpPort
                    smtpUser = $cfg.smtpUser
                    twilioFrom = $cfg.twilioFrom
                }
                $res.Close()
                continue
            }

            if ($localPath -eq "api/otp-config" -and $req.HttpMethod -eq "POST") {
                $body = Read-RequestBody $req
                $cfg = Load-GatewayConfig
                if ($null -ne $body) {
                    if ($null -ne $body.smsProvider)   { $cfg.smsProvider = [string]$body.smsProvider }
                    if ($null -ne $body.fast2smsKey -and $body.fast2smsKey -ne "__KEEP__") { $cfg.fast2smsKey = [string]$body.fast2smsKey }
                    if ($null -ne $body.twoFactorKey -and $body.twoFactorKey -ne "__KEEP__") { $cfg.twoFactorKey = [string]$body.twoFactorKey }
                    if ($null -ne $body.twilioSid -and $body.twilioSid -ne "__KEEP__") { $cfg.twilioSid = [string]$body.twilioSid }
                    if ($null -ne $body.twilioToken -and $body.twilioToken -ne "__KEEP__") { $cfg.twilioToken = [string]$body.twilioToken }
                    if ($null -ne $body.twilioFrom) { $cfg.twilioFrom = [string]$body.twilioFrom }
                    if ($null -ne $body.emailProvider) { $cfg.emailProvider = [string]$body.emailProvider }
                    if ($null -ne $body.smtpHost) { $cfg.smtpHost = [string]$body.smtpHost }
                    if ($null -ne $body.smtpPort) { $cfg.smtpPort = [int]$body.smtpPort }
                    if ($null -ne $body.smtpUser) { $cfg.smtpUser = [string]$body.smtpUser }
                    if ($null -ne $body.smtpPass -and $body.smtpPass -ne "__KEEP__") { $cfg.smtpPass = [string]$body.smtpPass }
                    if ($null -ne $body.resendKey -and $body.resendKey -ne "__KEEP__") { $cfg.resendKey = [string]$body.resendKey }
                    if ($null -ne $body.resendFrom) { $cfg.resendFrom = [string]$body.resendFrom }
                    Save-GatewayConfig $cfg
                }
                Send-JsonResponse $res 200 @{ ok = $true; message = "Gateway configuration saved on server." }
                $res.Close()
                continue
            }

            if ($localPath -eq "api/send-otp" -and $req.HttpMethod -eq "POST") {
                $body = Read-RequestBody $req
                $method = if ($body -and $body.method) { [string]$body.method } else { "mobile" }
                $contact = if ($body -and $body.contact) { ([string]$body.contact).Trim() } else { "" }
                if ([string]::IsNullOrWhiteSpace($contact)) {
                    Send-JsonResponse $res 400 @{ ok = $false; error = "Contact is required." }
                    $res.Close()
                    continue
                }

                $cfg = Load-GatewayConfig
                $rng = New-Object System.Random
                $otpCode = [string]$rng.Next(100000, 999999)
                $key = Normalize-ContactKey $contact $method

                if ($method -eq "email") {
                    $dispatch = Dispatch-RealEmail $cfg $contact $otpCode
                } else {
                    $digits = ($contact -replace '[^0-9]', '')
                    if ($digits.Length -lt 10) {
                        Send-JsonResponse $res 400 @{ ok = $false; error = "Enter a valid 10-digit mobile number." }
                        $res.Close()
                        continue
                    }
                    $digits10 = $digits.Substring($digits.Length - 10)
                    $dispatch = Dispatch-RealSms $cfg $digits10 $otpCode
                }

                if ($dispatch.ok) {
                    $script:OtpStore[$key] = @{
                        code = $otpCode
                        expires = (Get-Date).AddMinutes(5)
                    }
                    Send-JsonResponse $res 200 @{
                        ok = $true
                        provider = $dispatch.provider
                        detail = $dispatch.detail
                    }
                } else {
                    $statusCode = if ($dispatch.needsConfig) { 400 } else { 502 }
                    Send-JsonResponse $res $statusCode $dispatch
                }
                $res.Close()
                continue
            }

            if ($localPath -eq "api/verify-otp" -and $req.HttpMethod -eq "POST") {
                $body = Read-RequestBody $req
                $method = if ($body -and $body.method) { [string]$body.method } else { "mobile" }
                $contact = if ($body -and $body.contact) { ([string]$body.contact).Trim() } else { "" }
                $entered = if ($body -and $body.otp) { ([string]$body.otp).Trim() } else { "" }
                $key = Normalize-ContactKey $contact $method

                $record = $script:OtpStore[$key]
                if ($null -eq $record) {
                    Send-JsonResponse $res 400 @{ ok = $false; error = "No active OTP found for this contact. Request a new OTP." }
                    $res.Close()
                    continue
                }
                if ((Get-Date) -gt $record.expires) {
                    $script:OtpStore.Remove($key)
                    Send-JsonResponse $res 400 @{ ok = $false; error = "OTP expired. Please request a new OTP." }
                    $res.Close()
                    continue
                }
                if ($record.code -ne $entered) {
                    Send-JsonResponse $res 400 @{ ok = $false; error = "Incorrect OTP. Check your SMS/email and try again." }
                    $res.Close()
                    continue
                }

                $script:OtpStore.Remove($key)
                Send-JsonResponse $res 200 @{ ok = $true; verified = $true }
                $res.Close()
                continue
            }

            if ([string]::IsNullOrEmpty($localPath)) { $localPath = "index.html" }
            $filePath = Join-Path $folder $localPath

            if (Test-Path $filePath -PathType Leaf) {
                $ext = [System.IO.Path]::GetExtension($filePath).ToLower()
                $mime = "application/octet-stream"
                switch ($ext) {
                    ".html" { $mime = "text/html; charset=utf-8" }
                    ".css"  { $mime = "text/css; charset=utf-8" }
                    ".js"   { $mime = "application/javascript; charset=utf-8" }
                    ".json" { $mime = "application/json" }
                    ".png"  { $mime = "image/png" }
                    ".jpg"  { $mime = "image/jpeg" }
                    ".jpeg" { $mime = "image/jpeg" }
                    ".svg"  { $mime = "image/svg+xml" }
                    ".ico"  { $mime = "image/x-icon" }
                }
                $bytes = [System.IO.File]::ReadAllBytes($filePath)
                $res.ContentType = $mime
                $res.ContentLength64 = $bytes.Length
                if ($req.HttpMethod -ne "HEAD") {
                    $res.OutputStream.Write($bytes, 0, $bytes.Length)
                }
            } else {
                $res.StatusCode = 404
                $msg = [System.Text.Encoding]::UTF8.GetBytes("404 Not Found")
                $res.ContentLength64 = $msg.Length
                if ($req.HttpMethod -ne "HEAD") {
                    $res.OutputStream.Write($msg, 0, $msg.Length)
                }
            }
            $res.Close()
        } catch {}
    }
} catch {}
