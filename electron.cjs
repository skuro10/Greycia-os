const { app, BrowserWindow, ipcMain, shell, session } = require('electron')
const { spawn } = require('child_process')
const path = require('path')

const isDev = !app.isPackaged

app.setName('Greycia OS')
app.setPath('cache', path.join(app.getPath('appData'), 'Greycia OS', 'Cache'))
app.setPath('userData', path.join(app.getPath('appData'), 'Greycia OS', 'User Data'))
app.setPath('logs', path.join(app.getPath('appData'), 'Greycia OS', 'Logs'))
app.disableHardwareAcceleration()

function createWindow() {
  const window = new BrowserWindow({
    width: 1260,
    height: 720,
    minWidth: 420,
    minHeight: 320,
    title: 'Greycia OS',
    backgroundColor: '#87999a',
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
    },
  })

  if (isDev) window.loadURL('http://localhost:5173')
  else window.loadFile(path.join(__dirname, 'dist', 'index.html'))

  window.webContents.setWindowOpenHandler(({ url }) => {
    shell.openExternal(url)
    return { action: 'deny' }
  })
}

function runPowerShell(script) {
  return new Promise((resolve) => {
    const child = spawn('powershell.exe', ['-NoProfile', '-NonInteractive', '-ExecutionPolicy', 'Bypass', '-Command', script], { windowsHide: true })
    let stdout = ''
    let stderr = ''
    child.stdout.on('data', (chunk) => { stdout += chunk.toString() })
    child.stderr.on('data', (chunk) => { stderr += chunk.toString() })
    child.on('close', (code) => resolve({ code, stdout: stdout.trim(), stderr: stderr.trim() }))
    child.on('error', (error) => resolve({ code: 1, stdout: '', stderr: error.message }))
  })
}

ipcMain.handle('native:execute', async (_event, command) => {
  const normalized = String(command).trim().toLowerCase()
  const scripts = {
    'ipconfig': 'ipconfig',
    'ipconfig /all': 'ipconfig /all',
    'wifi status': 'netsh wlan show interfaces',
    'wifi networks': 'netsh wlan show networks mode=bssid',
    'wifi list': 'netsh wlan show profiles',
    'bluetooth status': "Get-PnpDevice -PresentOnly | Where-Object { $_.Class -eq 'Bluetooth' } | Select-Object Status, FriendlyName | Format-Table -AutoSize",
    'system info': 'Get-CimInstance Win32_OperatingSystem | Select-Object Caption, Version, BuildNumber, OSArchitecture | Format-List',
    'list files': 'Get-ChildItem | Format-Table Name, Mode, Length',
    'dir': 'Get-ChildItem | Format-Table Name, Mode, Length',
    'pwd': 'Get-Location | Format-Table Path',
    'whoami': 'whoami',
    'hostname': 'hostname',
    'task list': 'Get-Process | Sort-Object CPU -Descending | Select-Object -First 30 ProcessName, Id, CPU | Format-Table -AutoSize',
    'winget list': 'winget list',
    'ping google': 'ping -n 4 google.com',
    'native status': "Write-Output 'Greycia native bridge: connected'; Get-CimInstance Win32_OperatingSystem | Select-Object Caption, OSArchitecture | Format-List",
    'install chrome': 'winget install --exact --id Google.Chrome --accept-source-agreements --accept-package-agreements',
  }

  const aliases = {
    'install google chrome': 'install chrome',
    'winget install chrome': 'install chrome',
    'chrome': 'install chrome',
  }
  const resolved = aliases[normalized] || normalized

  if (!Object.prototype.hasOwnProperty.call(scripts, resolved)) {
    return { code: 1, stdout: '', stderr: 'greycia: command is not available in native mode' }
  }
  return runPowerShell(scripts[resolved])
})

ipcMain.handle('native:wifi-status', async () => runPowerShell('netsh wlan show interfaces'))
ipcMain.handle('native:wifi-networks', async () => runPowerShell('netsh wlan show networks mode=bssid'))
ipcMain.handle('native:wifi-connect', async (_event, ssid, password) => {
  const safeSsid = String(ssid).replace(/[^a-zA-Z0-9 ._-]/g, '')
  if (!safeSsid) return { code: 1, stdout: '', stderr: 'SSID is invalid' }
  if (password) {
    const safePassword = String(password).replace(/[^a-zA-Z0-9!@#$%^&*()_.-]/g, '')
    const profile = `<?xml version="1.0"?><WLANProfile xmlns="http://www.microsoft.com/networking/WLAN/profile/v1"><name>${safeSsid}</name><SSIDConfig><SSID><name>${safeSsid}</name></SSID></SSIDConfig><connectionType>ESS</connectionType><connectionMode>auto</connectionMode><MSM><security><authEncryption><authentication>WPA2PSK</authentication><encryption>AES</encryption><useOneX>false</useOneX></authEncryption><sharedKey><keyType>passPhrase</keyType><protected>false</protected><keyMaterial>${safePassword}</keyMaterial></sharedKey></security></MSM></WLANProfile>`
    const base64Profile = Buffer.from(profile).toString('base64')
    const result = await runPowerShell(`$p=[System.IO.Path]::GetTempFileName()+'.xml'; [IO.File]::WriteAllText($p,[Text.Encoding]::UTF8.GetString([Convert]::FromBase64String('${base64Profile}'))); netsh wlan add profile filename=$p user=current; netsh wlan connect name='${safeSsid}'`)
    return result
  }
  return runPowerShell(`netsh wlan connect name='${safeSsid}'`)
})
ipcMain.handle('native:wifi-disconnect', async () => runPowerShell('netsh wlan disconnect'))
ipcMain.handle('native:wifi-enable', async (_event, enabled) => {
  if (enabled) {
    await runPowerShell('netsh wlan set autoconfig managed=no interface="Wi-Fi"')
    await runPowerShell('netsh wlan set autoconfig managed=yes interface="Wi-Fi"')
  }
  return runPowerShell(`$adapter=Get-NetAdapter | Where-Object { $_.PhysicalMediaType -like '*802.11*' -or $_.Name -like '*Wi-Fi*' }; if ($adapter) { ${enabled ? 'Enable-NetAdapter -Name $adapter.Name -Confirm:$false' : 'Disable-NetAdapter -Name $adapter.Name -Confirm:$false'} }`)
})
ipcMain.handle('native:bluetooth-status', async () => runPowerShell("Get-PnpDevice -PresentOnly | Where-Object { $_.Class -eq 'Bluetooth' } | Select-Object Status, FriendlyName | Format-Table -AutoSize"))
ipcMain.handle('native:bluetooth-enable', async (_event, enabled) => runPowerShell(`${enabled ? 'Enable' : 'Disable'}-PnpDevice -Class Bluetooth -Confirm:$false`))
ipcMain.handle('native:bluetooth-settings', async () => runPowerShell("Start-Process 'ms-settings:bluetooth'"))
ipcMain.handle('native:open-external', async (_event, url) => {
  if (/^https?:\/\//i.test(String(url))) {
    await shell.openExternal(String(url))
    return true
  }
  return false
})

app.whenReady().then(() => {
  session.defaultSession.setPermissionRequestHandler((_webContents, permission, callback) => {
    const allowed = ['media', 'notifications', 'geolocation', 'bluetooth']
    callback(allowed.includes(permission))
  })
  createWindow()
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) createWindow()
})
