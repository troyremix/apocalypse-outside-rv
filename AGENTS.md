# 《窗外是末日》开发约定

在本仓库维护游戏。游戏名为《窗外是末日》，07 号房车是车名，雪幕是版本名。游戏源码在 `src/`，新脚本按执行顺序登记到 `src/modules.json`，素材在 `assets/`。以源码为准，功能改动后用 `node build.cjs` 更新根目录的离线 HTML。根据变更运行相关测试，参考 `tests/README.md`。

每完成一项独立、可验证的改动，检查差异，仅暂存相关文件，写清变更内容并提交 Git。将完成的提交推送到 origin 的当前开发分支，核对远端提交。多人协作时保留他人的历史，遇到分叉先核对差异。不要强制推送，不提交私密信息、个人存档、临时测试输出和本地依赖。

## Windows 上的 GitHub 同步

浏览器能打开 GitHub，命令行 Git 仍可能走直连。本机曾出现 Git 直连反复超时，临时使用 Windows 已有的本机代理后查询成功。每次会话首次同步前，用下面的 PowerShell 命令读取当前配置并只读核对远端。适用于本仓库的 GitHub HTTPS 地址，后续 Git 网络命令在同一进程复用 `@gitOptions`，换进程就重新读取配置。

```powershell
$remote = [uri](git remote get-url origin)
$branch = git branch --show-current
$gitOptions = @()
git config --get-urlmatch http.proxy $remote.AbsoluteUri | Out-Null
if ($LASTEXITCODE -eq 1 -and !($env:HTTPS_PROXY -or $env:HTTP_PROXY -or $env:ALL_PROXY -or $env:NO_PROXY)) {
    $system = [Net.WebRequest]::GetSystemWebProxy()
    $proxy = $system.GetProxy($remote)
    if (!$system.IsBypassed($remote) -and $proxy.IsLoopback -and $proxy.Scheme -in @('http','https') -and !$proxy.UserInfo) {
        $gitOptions = @('-c', "http.https://github.com/.proxy=$($proxy.AbsoluteUri)")
    }
}
git @gitOptions ls-remote --exit-code origin "refs/heads/$branch"
```

- 先比较远端提交与本地历史，确认可快进后用 `git @gitOptions push origin "HEAD:refs/heads/$branch"`。正式发版时用 `--atomic` 同时推送分支和对应版本标签。仅改文档不升游戏版本、不打新标签。
- 连接超时、重置或推送结果不明时，先用同样的参数查远端。已同步的分支和标签无须重推。其余情况先查代理和网络，调整后再试一次。不要循环执行相同的失败命令。认证、权限或分叉错误按具体原因处理。
- 保留已有代理和绕过规则。只对当前命令临时传参，不写死端口或 GitHub IP，不改系统或全局 Git 设置，不关闭 TLS 校验，不输出凭据。
- 推送后对照 `git rev-parse HEAD` 核实远端分支。发版时另查标签指向的提交、Pages 部署和 Release 附件。同步仍失败时保留本地提交，简要说明已完成内容和具体阻塞，避免重复汇报相同状态。
