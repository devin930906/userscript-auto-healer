# 用途：在本机 Windows 环境运行 TASK-005 的冷 Profile／预初始化 Profile 对照诊断。
#
# 关键流程说明：
# 1. 使用 $PSScriptRoot 定位仓库根目录，避免从其他当前目录启动时找不到项目文件。
# 2. 拒绝在 GitHub Actions Runner 中运行；本脚本只用于用户要求的本机诊断。
# 3. 检查锁定依赖已存在，然后运行项目构建，确保诊断使用当前源码生成的 dist 文件。
# 4. 在 Windows 系统临时目录下创建唯一诊断根目录和本次随机标记，再通过 Node.js
#    fs/promises.realpath 取得规范路径，避免路径别名误拒绝并防止复用旧 Profile。
# 5. 默认运行冷／预热 Profile 对照；指定 -OwnedChromeBootstrap 时，直接运行正式
#    TEST-006/008/009 的隔离自管 Chrome/CDP 测试，使用全新临时 Profile 并收集限量的
#    启动阶段、Profile 标记和 DevTools stderr 标记。两种模式都只运行一个测试用例。
# 6. 只在本脚本进程中设置本机诊断开关、随机凭证和隔离临时根目录，不伪装 Actions 环境。正式
#    Chrome 启动仍要求显式授权、签名 Chrome、独立临时 Profile、回环端点归属验证、
#    WebSocket 身份验证和原有 20 秒 CDP 启动期限。
# 7. 保存测试退出码，恢复本进程原有环境变量，并只清理本脚本创建且确认位于系统临时
#    目录内的随机目录。
#
# 重要变量：
# - $PSScriptRoot：本 .ps1 所在的 scripts 目录；所有仓库路径均从此处推导。
# - $repositoryRoot：仓库根目录，作为 npm 与 Node.js 命令的工作目录。
# - $diagnosticRoot：本轮唯一临时目录；不使用用户 Chrome Profile 或脚本数据。
# - $diagnosticRunId：本次随机凭证；目录名与标记文件必须都匹配才可启用本机隔离启动。
# - $canonicalDiagnosticRoot：Node.js 回读得到的规范化临时目录，用作 RUNNER_TEMP。
# - $savedEnvironment：保存后还原本进程中相关环境变量，避免诊断开关泄漏到后续操作。
# - $environmentSnapshotReady：只有完整保存原环境后才允许 finally 进行恢复或清理。
# - $OwnedChromeBootstrap：选择运行真实隔离 Chrome/CDP 测试；不改变产品启动参数。
# - $testPattern：本次只运行的精确 TASK-005 测试名称，防止误启动其他真实浏览器测试。
# - $resultCode：最终脚本退出码；保留构建或测试的实际失败状态。
#
# 路径、注册表及外部程序说明：
# - 不查询或修改注册表，不安装浏览器扩展，不调用外部服务，不改系统环境变量。
# - npm 仅运行仓库锁定依赖对应的 npm run build；Node.js 使用 node_modules 中已安装的依赖。
# - Chrome 路径、Authenticode 签名、Profile 和 CDP 端点由产品的现有测试逻辑检查。
# - -OwnedChromeBootstrap 只启用现有测试的本机隔离入口； stderr 收据仅保留固定 DevTools
#   marker 是否出现及相对时间区间，不输出原始 stderr、端点、PID 或 Profile 内容。
# - 清理目标由本脚本新建，路径需在系统临时目录内且不能是重解析点才会删除。
#
# 执行注意事项：
# - 需要 Windows、PowerShell 7、Node.js 22 或更高版本、已安装项目依赖，以及有效签名的
#   Google Chrome。诊断使用两个新建的临时 Profile，不读取或复用日常浏览器资料。
# - 不要把环境变量 GITHUB_ACTIONS 设为 true 来模拟 Runner；本脚本检测到该值时会拒绝运行。
# - 默认检查 Profile 预初始化；指定 -OwnedChromeBootstrap 时检查应用自管 Chrome/CDP 启动。
#   Chrome 失败、Profile 清理无法确认或测试返回非零时，脚本以真实非零状态退出。
#   失败结果不授权调整 Chrome 启动参数、超时、PID/端点所有权或安全边界。
# - 本机对照只是一项受控诊断，不等同 TASK-005 根因已确定、Stable 验收通过或人工验收通过。
#
# 验证方式：从任意工作目录运行本脚本；核对构建输出、冷／预热对照的 TAP 结果与最终退出码。

param(
    # 只修改测试夹具中的无 CDP Profile 预热命令；不会改应用的 Chrome 启动参数。
    [switch]$DisableGpuForProfileWarmup,

    # 改为运行真实签名 Chrome 的 TEST-006/008/009 隔离启动对照。
    [switch]$OwnedChromeBootstrap
)

Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

$repositoryRoot = Split-Path -Parent $PSScriptRoot
$diagnosticRoot = $null
$canonicalDiagnosticRoot = $null
$savedEnvironment = @{}
$environmentSnapshotReady = $false
$environmentNames = @(
    'GITHUB_ACTIONS',
    'GITHUB_EVENT_NAME',
    'RUNNER_TEMP',
    'UAH_TEST_LOCAL_CHROME_DIAGNOSTIC',
    'UAH_TEST_LOCAL_CHROME_DIAGNOSTIC_RUN_ID',
    'UAH_TEST_CHROME_PROFILE_PREINIT_COMPARE',
    'UAH_TEST_CHROME_PROFILE_PREINIT_DISABLE_GPU',
    'UAH_TEST_CHROME_CPU_PRESSURE',
    'UAH_TEST_CHROME_BOOT_LOG'
)
$resultCode = 0
$locationPushed = $false

try {
    # 快照必须先于任何可能抛错的参数或环境校验；否则 finally 不知道原环境变量，
    # 不能用空快照删除或覆盖调用方环境。
    foreach ($name in $environmentNames) {
        $existingVariable = Get-Item -LiteralPath "Env:$name" -ErrorAction SilentlyContinue
        if ($null -ne $existingVariable) {
            $savedEnvironment[$name] = $existingVariable.Value
        }
    }
    $environmentSnapshotReady = $true

    if ($DisableGpuForProfileWarmup -and $OwnedChromeBootstrap) {
        throw 'GPU 预热变量只适用于默认的无 CDP Profile 对照，不能与自管 CDP 启动模式并用。'
    }
    if ($PSVersionTable.PSVersion.Major -lt 7) {
        throw '本机 TASK-005 诊断脚本要求 PowerShell 7。'
    }
    if ($env:GITHUB_ACTIONS -eq 'true') {
        throw '拒绝在 GitHub Actions Runner 中执行；本脚本只用于本机诊断。'
    }

    if (-not (Test-Path -LiteralPath (Join-Path $repositoryRoot 'package.json') -PathType Leaf)) {
        throw '无法从脚本所在位置定位仓库 package.json。'
    }
    if (-not (Test-Path -LiteralPath (Join-Path $repositoryRoot 'node_modules') -PathType Container)) {
        throw '项目依赖目录 node_modules 不存在；请先按项目说明安装锁定依赖。'
    }

    $nodeVersionText = node -p 'process.versions.node'
    if ($LASTEXITCODE -ne 0) {
        throw '无法读取当前 Node.js 版本。'
    }
    $nodeVersion = [version]::Parse($nodeVersionText)
    if ($nodeVersion -lt [version]'22.0') {
        throw "项目要求 Node.js 22 或更高版本；当前版本为 $nodeVersion。"
    }

    Push-Location -LiteralPath $repositoryRoot
    $locationPushed = $true

    Write-Output 'TASK-005 本机诊断：开始构建。'
    npm run build
    if ($LASTEXITCODE -ne 0) {
        $resultCode = $LASTEXITCODE
        throw "项目构建失败，npm 退出码：$resultCode。"
    }

    $diagnosticRunId = [guid]::NewGuid().ToString('N')
    $diagnosticRoot = Join-Path ([System.IO.Path]::GetTempPath()) (
        'uah-task005-local-' + $diagnosticRunId
    )
    if (Test-Path -LiteralPath $diagnosticRoot) {
        throw '本次随机诊断目录已经存在；拒绝复用可能含旧 Profile 的目录。'
    }
    [System.IO.Directory]::CreateDirectory($diagnosticRoot) | Out-Null
    $runMarkerPath = Join-Path $diagnosticRoot '.uah-task005-local-diagnostic-run'
    [System.IO.File]::WriteAllText(
        $runMarkerPath,
        $diagnosticRunId,
        [System.Text.UTF8Encoding]::new($false)
    )
    $env:RUNNER_TEMP = $diagnosticRoot
    $env:UAH_TEST_LOCAL_CHROME_DIAGNOSTIC_RUN_ID = $diagnosticRunId

    # 与测试中的 fs/promises.realpath 保持同一规范化规则，避免 8.3 短路径或目录别名误判。
    $canonicalDiagnosticRoot = node -e "require('node:fs/promises').realpath(process.env.RUNNER_TEMP).then(x=>process.stdout.write(x))"
    if ($LASTEXITCODE -ne 0 -or [string]::IsNullOrWhiteSpace($canonicalDiagnosticRoot)) {
        throw '无法将本机诊断临时目录规范化。'
    }
    $env:RUNNER_TEMP = $canonicalDiagnosticRoot

    # 即使调用者的会话曾设置这些变量，也不让本机脚本冒充 Actions 运行环境。
    Remove-Item Env:GITHUB_ACTIONS -ErrorAction SilentlyContinue
    Remove-Item Env:GITHUB_EVENT_NAME -ErrorAction SilentlyContinue

    # 启用范围只覆盖本次进程以及 RUNNER_TEMP 下由当前单项测试创建的空白 Profile。
    $env:UAH_TEST_LOCAL_CHROME_DIAGNOSTIC = 'true'
    $env:UAH_TEST_CHROME_PROFILE_PREINIT_COMPARE = if ($OwnedChromeBootstrap) { 'false' } else { 'true' }
    $env:UAH_TEST_CHROME_PROFILE_PREINIT_DISABLE_GPU = if ($DisableGpuForProfileWarmup) { 'true' } else { 'false' }
    $env:UAH_TEST_CHROME_CPU_PRESSURE = 'false'
    $env:UAH_TEST_CHROME_BOOT_LOG = 'true'

    if ($OwnedChromeBootstrap) {
        $testPattern = 'TEST-006/008/009: isolated signed Chrome presents owned CDP HTTP only'
        Write-Output 'TASK-005 本机诊断：运行真实签名 Chrome 的隔离 CDP 启动测试。'
        # TAP 输出让脚本可以区分真正运行成功与 Node 将受保护测试跳过的情况。
        $testOutput = @(
            node --test --test-reporter=tap --test-concurrency=1 `
                "--test-name-pattern=$testPattern" `
                dist/tests/browser/owned-chrome.test.js 2>&1
        )
        $nodeExitCode = $LASTEXITCODE
        $testOutput | ForEach-Object { Write-Output $_ }
        if ($nodeExitCode -ne 0) {
            $resultCode = $nodeExitCode
        }
        else {
            $testText = $testOutput -join [Environment]::NewLine
            $expectedOkLine = 'ok 1 - ' + [regex]::Escape($testPattern)
            if ($testText -notmatch "(?m)^$expectedOkLine\s*$" -or
                $testText -match '(?m)^ok 1 - .*# SKIP') {
                $resultCode = 1
                Write-Error '隔离 Chrome/CDP 测试被跳过或没有产生预期 TAP 通过行。'
            }
            else {
                $resultCode = 0
            }
        }
    }
    else {
        $testPattern = 'TASK-005/TEST-006/008/009: cold-versus-preinitialized profile'
        Write-Output 'TASK-005 本机诊断：运行隔离冷／预热 Profile 对照。'
        # 必须读取 TAP 结果；Node 测试被跳过时退出码仍为 0，不能据此记为诊断通过。
        $testOutput = @(
            node --test --test-reporter=tap --test-concurrency=1 `
                "--test-name-pattern=$testPattern" `
                dist/tests/browser/owned-chrome.test.js 2>&1
        )
        $nodeExitCode = $LASTEXITCODE
        $testOutput | ForEach-Object { Write-Output $_ }
        if ($nodeExitCode -ne 0) {
            $resultCode = $nodeExitCode
        }
        else {
            $testText = $testOutput -join [Environment]::NewLine
            $expectedOkLine = 'ok 1 - ' + [regex]::Escape($testPattern)
            if ($testText -notmatch "(?m)^$expectedOkLine\s*$" -or
                $testText -match '(?m)^ok 1 - .*# SKIP') {
                $resultCode = 1
                Write-Error '冷／预热 Profile 对照被跳过或没有产生预期 TAP 通过行。'
            }
            else {
                $resultCode = 0
            }
        }
    }
}
catch {
    if ($resultCode -eq 0) {
        $resultCode = 1
    }
    Write-Error $_
}
finally {
    if ($locationPushed) {
        Pop-Location
    }

    if ($environmentSnapshotReady) {
        foreach ($name in $environmentNames) {
            if ($savedEnvironment.ContainsKey($name)) {
                Set-Item -LiteralPath "Env:$name" -Value $savedEnvironment[$name]
            }
            else {
                Remove-Item -LiteralPath "Env:$name" -ErrorAction SilentlyContinue
            }
        }
    }

    if ($diagnosticRoot -and [System.IO.Directory]::Exists($diagnosticRoot)) {
        $temporaryBase = [System.IO.Path]::GetFullPath([System.IO.Path]::GetTempPath()).TrimEnd('\') + '\'
        $targetFullPath = [System.IO.Path]::GetFullPath($diagnosticRoot).TrimEnd('\') + '\'
        $targetInfo = Get-Item -LiteralPath $diagnosticRoot -Force -ErrorAction SilentlyContinue
        $isWithinTemp = $targetFullPath.StartsWith(
            $temporaryBase,
            [System.StringComparison]::OrdinalIgnoreCase
        )
        $isReparsePoint = $null -ne $targetInfo -and
            (($targetInfo.Attributes -band [System.IO.FileAttributes]::ReparsePoint) -ne 0)

        if ($isWithinTemp -and -not $isReparsePoint) {
            Remove-Item -LiteralPath $diagnosticRoot -Recurse -Force
        }
        else {
            Write-Warning '临时目录不满足安全清理条件；保留目录并请人工检查。'
        }
    }
}

exit $resultCode
