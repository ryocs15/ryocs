# Signs a release so the app's one-click update accepts it. The private key never leaves this PC.
#   powershell -File tools\sign-release.ps1 -NewKey          once: makes the key (Windows-encrypted in %USERPROFILE%\.ryocs\) and
#                                                           writes its public half to assets\release-key.pub (commit that file)
#   powershell -File tools\sign-release.ps1 1.2.7           after the release build: signs the draft release v1.2.7's SHA256SUMS,
#                                                           uploads SHA256SUMS.sig and publishes the release
#   powershell -File tools\sign-release.ps1 -Backup E:\k.txt   writes the private key in plain text (keep it offline, e.g. a USB stick)
#   powershell -File tools\sign-release.ps1 -Restore E:\k.txt  takes the key back from such a copy (a new PC or Windows account)
# Without the key no update can be signed: apps then refuse one-click updates and people have to install by hand.
param([string]$Version, [switch]$NewKey, [string]$Backup, [string]$Restore)
$ErrorActionPreference = 'Stop'
Add-Type -AssemblyName System.Core, System.Security
$C = [System.Security.Cryptography.CngKeyBlobFormat]
$keyFile = Join-Path $env:USERPROFILE '.ryocs\release-key.dpapi'
$pubFile = Join-Path $PSScriptRoot '..\assets\release-key.pub'
$scope = [System.Security.Cryptography.DataProtectionScope]::CurrentUser

function Save-Key([byte[]]$blob) {
  New-Item -ItemType Directory -Force (Split-Path $keyFile) | Out-Null
  $p = [System.Security.Cryptography.ProtectedData]::Protect($blob, $null, $scope)
  [IO.File]::WriteAllText($keyFile, [Convert]::ToBase64String($p))
  $k = [System.Security.Cryptography.CngKey]::Import($blob, $C::EccPrivateBlob)
  [IO.File]::WriteAllText($pubFile, [Convert]::ToBase64String($k.Export($C::EccPublicBlob)) + "`n")
}
function Read-Key {
  if (-not (Test-Path $keyFile)) { throw "No release key on this PC ($keyFile). Run -NewKey once, or -Restore from your copy." }
  [System.Security.Cryptography.ProtectedData]::Unprotect([Convert]::FromBase64String([IO.File]::ReadAllText($keyFile)), $null, $scope)
}

if ($NewKey) {
  if (Test-Path $keyFile) { throw "A release key already exists: $keyFile. A new one would make every installed RYOCS refuse your updates." }
  $p = New-Object System.Security.Cryptography.CngKeyCreationParameters
  $p.ExportPolicy = [System.Security.Cryptography.CngExportPolicies]::AllowPlaintextExport
  $k = [System.Security.Cryptography.CngKey]::Create([System.Security.Cryptography.CngAlgorithm]::ECDsaP256, [NullString]::Value, $p) # no name: not kept in the Windows key store
  Save-Key $k.Export($C::EccPrivateBlob)
  "Key made. Commit assets\release-key.pub, and make an offline copy now: -Backup <path on a USB stick>"
  return
}
if ($Backup) {
  [IO.File]::WriteAllText($Backup, [Convert]::ToBase64String((Read-Key)))
  "Written to $Backup. Anyone with this file can sign RYOCS updates: keep it offline."
  return
}
if ($Restore) {
  if (Test-Path $keyFile) { throw "A release key already exists: $keyFile" }
  Save-Key ([Convert]::FromBase64String([IO.File]::ReadAllText($Restore).Trim()))
  "Key restored. assets\release-key.pub must be unchanged (git diff)."
  return
}
if ($Version -notmatch '^\d+\.\d+\.\d+$') { throw 'Give the version, e.g. 1.2.7' }
$tag = "v$Version"
$tmp = Join-Path ([IO.Path]::GetTempPath()) "ryocs-sign-$Version"
New-Item -ItemType Directory -Force $tmp | Out-Null
# Signing says "this is what the release build made". So: the release must still be a draft, and its two files must have been
# uploaded by the build (github-actions[bot]), not by a person: someone in the GitHub account could replace them before you sign.
$rel = (gh api "repos/ryocs15/ryocs/releases?per_page=30" | ConvertFrom-Json) | Where-Object { $_.tag_name -eq $tag }
if (-not $rel) { throw "No release $tag (a draft is listed only for the repository's owner: gh auth status)" }
if (-not $rel.draft) { throw "$tag is already published; sign only the draft the release build made" }
$setup = "RYOCS-Setup-$Version.exe"
foreach ($n in 'SHA256SUMS', $setup) {
  $a = $rel.assets | Where-Object { $_.name -eq $n }
  if (-not $a) { throw "$n is missing from the draft $tag" }
  if ($a.uploader.login -ne 'github-actions[bot]') { throw "$n was uploaded by $($a.uploader.login), not by the release build" }
}
if (@($rel.assets).Count -ne 2) { throw "The draft $tag has other files too: $(($rel.assets | ForEach-Object name) -join ', ')" }
gh release download $tag --repo ryocs15/ryocs --pattern SHA256SUMS --pattern $setup --dir $tmp --clobber
if ($LASTEXITCODE) { throw "Could not download the files of $tag" }
$sums = [IO.File]::ReadAllBytes((Join-Path $tmp 'SHA256SUMS'))
$hash = (Get-FileHash (Join-Path $tmp $setup) -Algorithm SHA256).Hash.ToLower()
if ([Text.Encoding]::UTF8.GetString($sums).Trim() -ne "$hash  $setup") { throw "SHA256SUMS does not match $setup" }
"SHA256SUMS of ${tag} (checked against the installer):"
[Text.Encoding]::UTF8.GetString($sums)
$k = [System.Security.Cryptography.CngKey]::Import((Read-Key), $C::EccPrivateBlob)
$e = New-Object System.Security.Cryptography.ECDsaCng($k)
$e.HashAlgorithm = [System.Security.Cryptography.CngAlgorithm]::Sha256
$sig = $e.SignData($sums)
# checked with the public key the app has, before anything is uploaded
$pub = [System.Security.Cryptography.CngKey]::Import([Convert]::FromBase64String([IO.File]::ReadAllText($pubFile).Trim()), $C::EccPublicBlob)
$v = New-Object System.Security.Cryptography.ECDsaCng($pub)
$v.HashAlgorithm = [System.Security.Cryptography.CngAlgorithm]::Sha256
if (-not $v.VerifyData($sums, $sig)) { throw 'The key does not match assets\release-key.pub' }
$sigFile = Join-Path $tmp 'SHA256SUMS.sig'
[IO.File]::WriteAllText($sigFile, [Convert]::ToBase64String($sig) + "`n")
gh release upload $tag $sigFile --repo ryocs15/ryocs --clobber
if ($LASTEXITCODE) { throw 'Upload failed' }
gh release edit $tag --repo ryocs15/ryocs --draft=false --latest
if ($LASTEXITCODE) { throw 'Could not publish the release' }
"$tag is signed and published."
