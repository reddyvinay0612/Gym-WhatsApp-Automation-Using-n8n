### HOW TO USE THIS SCRIPT ###
# 1. Copy your Google Sheet URL from the browser
# 2. Paste it between the quotes on the SHEET_URL line below
# 3. Run this script in PowerShell (right-click -> Run with PowerShell)
# 4. Done! All 7 workflow files will be updated

$SHEET_URL = "PASTE_YOUR_GOOGLE_SHEET_URL_HERE"
$OWNER_EMAIL = "PASTE_YOUR_GMAIL_HERE"

# --- Don't change anything below this line ---

$workflowDir = "$PSScriptRoot\workflows"
$settingsPath = "$PSScriptRoot\sheet\Settings.csv"

if ($SHEET_URL -like "*PASTE*") {
    Write-Host "ERROR: Please paste your Google Sheet URL in this script first!" -ForegroundColor Red
    Write-Host "Open this file in Notepad and replace PASTE_YOUR_GOOGLE_SHEET_URL_HERE" -ForegroundColor Yellow
    pause
    exit
}

Write-Host "Replacing Sheet URL in all 7 workflow files..." -ForegroundColor Cyan

$count = 0
Get-ChildItem "$workflowDir\*.json" | ForEach-Object {
    $content = Get-Content $_.FullName -Raw -Encoding UTF8
    $newContent = $content -replace 'PASTE_YOUR_GOOGLE_SHEET_URL', $SHEET_URL
    # Also replace owner email in 06_error.json
    $newContent = $newContent -replace 'PASTE_OWNER_EMAIL', $OWNER_EMAIL
    Set-Content $_.FullName -Value $newContent -Encoding UTF8 -NoNewline
    $replaced = ([regex]::Matches($content, 'PASTE_YOUR_GOOGLE_SHEET_URL')).Count
    $count += $replaced
    Write-Host "  $($_.Name) -> $replaced replacement(s)" -ForegroundColor Green
}

# Update Settings.csv with owner email
$settings = Get-Content $settingsPath -Raw -Encoding UTF8
$settings = $settings -replace 'owner_email,', "owner_email,$OWNER_EMAIL"
Set-Content $settingsPath -Value $settings -Encoding UTF8 -NoNewline
Write-Host "  Settings.csv -> owner_email updated" -ForegroundColor Green

Write-Host ""
Write-Host "SUCCESS! $count placeholders replaced." -ForegroundColor Green
Write-Host ""
Write-Host "NEXT STEPS:" -ForegroundColor Yellow
Write-Host "  1. Go to n8n -> Import Workflow" -ForegroundColor White
Write-Host "  2. Import 06_error.json FIRST" -ForegroundColor White
Write-Host "  3. Then import 01 through 05 and 07" -ForegroundColor White
Write-Host "  4. Set timezone = Asia/Kolkata on each workflow" -ForegroundColor White
Write-Host "  5. Activate all workflows" -ForegroundColor White
Write-Host ""
pause
