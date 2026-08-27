$file = 'src\App.jsx'
$lines = Get-Content $file
$startLine = $null
$endLine = $null
for ($idx = 0; $idx -lt $lines.Count; $idx++) {
    if ($lines[$idx] -match 'const _NewsCard_REMOVED') { $startLine = $idx }
    if ($null -ne $startLine -and $lines[$idx] -eq '*/') { $endLine = $idx; break }
}
if ($null -ne $startLine -and $null -ne $endLine) {
    $before = $lines[0..($startLine - 1)]
    $after = $lines[($endLine + 1)..($lines.Count - 1)]
    $newLines = $before + $after
    $newLines | Set-Content $file
    Write-Host "SUCCESS: Removed lines $startLine to $endLine"
} else {
    Write-Host "WARNING: Could not find block. startLine=$startLine endLine=$endLine"
}
