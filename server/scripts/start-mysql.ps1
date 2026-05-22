$mysqlExe = "C:\Program Files\MySQL\MySQL Server 8.4\bin\mysqld.exe"
$mysqlArgs = '"--basedir=C:\Program Files\MySQL\MySQL Server 8.4" --datadir=C:\ProgramData\MySQL\GISData --port=3306 --bind-address=127.0.0.1'

if (-not (Test-Path $mysqlExe)) {
  Write-Error "MySQL executable not found: $mysqlExe"
  exit 1
}

$running = Get-Process -Name "mysqld" -ErrorAction SilentlyContinue
if ($running) {
  Write-Output "mysqld is already running."
  exit 0
}

Start-Process -FilePath $mysqlExe -ArgumentList $mysqlArgs -WindowStyle Hidden
Write-Output "mysqld started."
