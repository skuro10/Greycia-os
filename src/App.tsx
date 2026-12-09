import { useEffect, useRef, useState } from 'react'
import {
  AppWindow,
  Bell,
  Bluetooth,
  ChevronRight,
  CircleUserRound,
  Cloud,
  Command,
  FileText,
  Folder,
  Globe,
  HardDrive,
  Home,
  Image,
  Laptop,
  LayoutGrid,
  Maximize2,
  Minimize2,
  Moon,
  Music2,
  Search,
  Settings,
  TerminalSquare,
  Volume2,
  Wifi,
  X,
} from 'lucide-react'
import './greycia.css'

declare global {
  interface Window {
    greyciaNative?: {
      execute: (command: string) => Promise<{ code: number; stdout: string; stderr: string }>
      getWifiStatus: () => Promise<{ code: number; stdout: string; stderr: string }>
      getWifiNetworks: () => Promise<{ code: number; stdout: string; stderr: string }>
      wifiConnect: (ssid: string, password?: string) => Promise<{ code: number; stdout: string; stderr: string }>
      wifiDisconnect: () => Promise<{ code: number; stdout: string; stderr: string }>
      setWifiEnabled: (enabled: boolean) => Promise<{ code: number; stdout: string; stderr: string }>
      getBluetoothStatus: () => Promise<{ code: number; stdout: string; stderr: string }>
      setBluetoothEnabled: (enabled: boolean) => Promise<{ code: number; stdout: string; stderr: string }>
      openBluetoothSettings: () => Promise<{ code: number; stdout: string; stderr: string }>
      openExternal: (url: string) => Promise<boolean>
    }
  }
}

type AppId = 'files' | 'notes' | 'browser' | 'terminal' | 'settings'

const apps: { id: AppId; name: string; icon: typeof Folder; color: string }[] = [
  { id: 'files', name: 'Files', icon: Folder, color: '#77b7ff' },
  { id: 'notes', name: 'Notes', icon: FileText, color: '#f7cd62' },
  { id: 'browser', name: 'Browser', icon: Globe, color: '#63d6a5' },
  { id: 'terminal', name: 'Terminal', icon: TerminalSquare, color: '#b8a0ff' },
  { id: 'settings', name: 'Settings', icon: Settings, color: '#b1bac4' },
]

function App() {
  const [openApp, setOpenApp] = useState<AppId | null>('files')
  const [openApps, setOpenApps] = useState<AppId[]>(['files'])
  const [minimizedApps, setMinimizedApps] = useState<AppId[]>([])
  const [runningApps, setRunningApps] = useState<AppId[]>(() => JSON.parse(localStorage.getItem('greycia-running-apps') ?? '["files"]') as AppId[])
  const [launcher, setLauncher] = useState(false)
  const [launcherQuery, setLauncherQuery] = useState('')
  const [controlPanel, setControlPanel] = useState(false)
  const [wifiEnabled, setWifiEnabled] = useState(true)
  const [bluetoothEnabled, setBluetoothEnabled] = useState(true)
  const [wifiNetworks, setWifiNetworks] = useState<string[]>([])
  const [bluetoothDevices, setBluetoothDevices] = useState<string[]>([])
  const [networkMessage, setNetworkMessage] = useState('')
  const [darkMode, setDarkMode] = useState(() => localStorage.getItem('greycia-dark-mode') === 'on')
  const [volume, setVolume] = useState(68)
  const [windowMode, setWindowMode] = useState<'normal' | 'maximized' | 'fullscreen'>('normal')
  const [windowPosition, setWindowPosition] = useState<{ x: number; y: number } | null>(null)
  const [windowSize, setWindowSize] = useState<{ width: number; height: number } | null>(null)
  const [windowDragging, setWindowDragging] = useState(false)
  const [windowResizing, setWindowResizing] = useState(false)
  const dragOffset = useRef({ x: 0, y: 0 })
  const resizeOrigin = useRef<{ x: number; y: number; left: number; top: number; width: number; height: number; edge: string } | null>(null)
  const [accent, setAccent] = useState(() => localStorage.getItem('greycia-accent') ?? '#77b7ff')
  const [time, setTime] = useState(() => new Date())
  const [terminalLine, setTerminalLine] = useState('')
  const [terminalOutput, setTerminalOutput] = useState<string[]>(['Greycia OS 1.0', 'Type `help` to begin.'])
  const [notes, setNotes] = useState(() => localStorage.getItem('greycia-notes') ?? 'Welcome to Greycia OS\n\nYour quiet, focused workspace.')
  const [profileOpen, setProfileOpen] = useState(false)
  const [displayName, setDisplayName] = useState(() => localStorage.getItem('greycia-display-name') ?? 'Greycia User')
  const [brightness, setBrightness] = useState(() => Number(localStorage.getItem('greycia-brightness') ?? '100'))
  const [uiScale, setUiScale] = useState(() => localStorage.getItem('greycia-ui-scale') ?? 'Standard')
  const [highContrast, setHighContrast] = useState(() => localStorage.getItem('greycia-high-contrast') === 'on')
  const [reduceMotion, setReduceMotion] = useState(() => localStorage.getItem('greycia-reduce-motion') === 'on')
  const [language, setLanguage] = useState(() => localStorage.getItem('greycia-language') ?? 'Indonesia')
  const [timeFormat, setTimeFormat] = useState(() => localStorage.getItem('greycia-time-format') ?? '24-hour')
  const [hiddenApps, setHiddenApps] = useState<AppId[]>(() => JSON.parse(localStorage.getItem('greycia-hidden-apps') ?? '[]') as AppId[])

  useEffect(() => {
    const timer = window.setInterval(() => setTime(new Date()), 1000)
    return () => window.clearInterval(timer)
  }, [])

  useEffect(() => {
    localStorage.setItem('greycia-notes', notes)
  }, [notes])

  useEffect(() => {
    document.documentElement.dataset.theme = darkMode ? 'dark' : 'light'
    localStorage.setItem('greycia-dark-mode', darkMode ? 'on' : 'off')
  }, [darkMode])

  useEffect(() => {
    localStorage.setItem('greycia-accent', accent)
  }, [accent])

  useEffect(() => {
    localStorage.setItem('greycia-display-name', displayName)
  }, [displayName])

  useEffect(() => {
    localStorage.setItem('greycia-brightness', String(brightness))
    document.documentElement.style.setProperty('--greycia-brightness', String(brightness / 100))
  }, [brightness])

  useEffect(() => { localStorage.setItem('greycia-ui-scale', uiScale) }, [uiScale])
  useEffect(() => { localStorage.setItem('greycia-high-contrast', highContrast ? 'on' : 'off') }, [highContrast])
  useEffect(() => { localStorage.setItem('greycia-reduce-motion', reduceMotion ? 'on' : 'off') }, [reduceMotion])
  useEffect(() => { localStorage.setItem('greycia-language', language) }, [language])
  useEffect(() => { localStorage.setItem('greycia-time-format', timeFormat) }, [timeFormat])
  useEffect(() => { localStorage.setItem('greycia-hidden-apps', JSON.stringify(hiddenApps)) }, [hiddenApps])
  useEffect(() => { localStorage.setItem('greycia-running-apps', JSON.stringify(runningApps)) }, [runningApps])

  useEffect(() => {
    if (!controlPanel) return

    const closeControlPanel = (event: PointerEvent) => {
      const target = event.target as HTMLElement
      if (target.closest('.control-panel') || target.closest('.status-cluster')) return
      setControlPanel(false)
    }

    document.addEventListener('pointerdown', closeControlPanel)
    return () => document.removeEventListener('pointerdown', closeControlPanel)
  }, [controlPanel])

  useEffect(() => {
    if (!controlPanel || !window.greyciaNative) return
    void window.greyciaNative.getWifiStatus().then((result) => {
      setWifiEnabled(!result.stderr && /State\s*:\s*connected|SSID/i.test(result.stdout))
    })
    void window.greyciaNative.getWifiNetworks().then((result) => {
      const names = [...result.stdout.matchAll(/^SSID \d+ : (.+)$/gm)].map((match) => match[1].trim()).filter(Boolean)
      setWifiNetworks([...new Set(names)])
    })
    void window.greyciaNative.getBluetoothStatus().then((result) => {
      setBluetoothEnabled(!result.stderr && /OK|Connected/i.test(result.stdout))
      const names = result.stdout.split(/\r?\n/).map((line) => line.replace(/^\s*OK\s+/, '').trim()).filter((line) => line && line !== 'FriendlyName')
      setBluetoothDevices([...new Set(names)])
    })
  }, [controlPanel])

  const open = (id: AppId) => {
    setRunningApps((current) => current.includes(id) ? current : [...current, id])
    setOpenApps((current) => current.includes(id) ? current : [...current, id])
    setMinimizedApps((current) => current.filter((appId) => appId !== id))
    setOpenApp(id)
    setWindowMode('normal')
    setWindowPosition(null)
    setWindowSize(null)
    setLauncher(false)
  }

  const toggleRunningApp = (id: AppId) => {
    if (openApps.includes(id) && openApp === id) {
      setOpenApps((current) => current.filter((appId) => appId !== id))
      setMinimizedApps((current) => current.includes(id) ? current : [...current, id])
      setOpenApp(openApps.find((appId) => appId !== id) ?? null)
      setWindowPosition(null)
      setWindowSize(null)
      return
    }
    if (minimizedApps.includes(id)) {
      setMinimizedApps((current) => current.filter((appId) => appId !== id))
    }
    open(id)
  }

  const startWindowDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    if (windowMode !== 'normal' || (event.target as HTMLElement).closest('button')) return
    const windowElement = event.currentTarget.closest('.window') as HTMLElement | null
    if (!windowElement) return
    const rect = windowElement.getBoundingClientRect()
    dragOffset.current = { x: event.clientX - rect.left, y: event.clientY - rect.top }
    setWindowPosition({ x: rect.left, y: rect.top })
    setWindowDragging(true)
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  const moveWindow = (event: React.PointerEvent<HTMLDivElement>) => {
    if (!windowDragging) return
    const windowElement = event.currentTarget.closest('.window') as HTMLElement | null
    if (!windowElement) return
    const rect = windowElement.getBoundingClientRect()
    const topbarHeight = 36
    const dockSpace = 82
    const maxX = window.innerWidth - rect.width
    const maxY = window.innerHeight - topbarHeight - rect.height - dockSpace
    setWindowPosition({
      x: Math.max(0, Math.min(event.clientX - dragOffset.current.x, maxX)),
      y: Math.max(topbarHeight, Math.min(event.clientY - dragOffset.current.y, maxY)),
    })
  }

  const stopWindowDrag = (event: React.PointerEvent<HTMLDivElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId)
    setWindowDragging(false)
  }

  const startWindowResize = (event: React.PointerEvent<HTMLButtonElement>, edge: string) => {
    if (windowMode !== 'normal') return
    event.preventDefault()
    event.stopPropagation()
    const windowElement = event.currentTarget.closest('.window') as HTMLElement | null
    if (!windowElement) return
    const rect = windowElement.getBoundingClientRect()
    resizeOrigin.current = { x: event.clientX, y: event.clientY, left: rect.left, top: rect.top, width: rect.width, height: rect.height, edge }
    setWindowPosition({ x: rect.left, y: rect.top })
    setWindowSize({ width: rect.width, height: rect.height })
    setWindowResizing(true)
    event.currentTarget.setPointerCapture(event.pointerId)
  }

  const moveWindowResize = (event: React.PointerEvent<HTMLButtonElement>) => {
    const origin = resizeOrigin.current
    if (!origin) return
    const dx = event.clientX - origin.x
    const dy = event.clientY - origin.y
    const minWidth = 320
    const minHeight = 260
    let left = origin.left
    let top = origin.top
    let width = origin.width
    let height = origin.height

    if (origin.edge.includes('e')) width = Math.max(minWidth, Math.min(origin.width + dx, window.innerWidth - origin.left))
    if (origin.edge.includes('s')) height = Math.max(minHeight, Math.min(origin.height + dy, window.innerHeight - origin.top - 82))
    if (origin.edge.includes('w')) {
      const nextWidth = Math.max(minWidth, Math.min(origin.width - dx, origin.left + origin.width))
      left = origin.left + origin.width - nextWidth
      width = nextWidth
    }
    if (origin.edge.includes('n')) {
      const nextHeight = Math.max(minHeight, Math.min(origin.height - dy, origin.top + origin.height - 36))
      top = origin.top + origin.height - nextHeight
      height = nextHeight
    }

    setWindowPosition({ x: Math.max(0, left), y: Math.max(36, top) })
    setWindowSize({ width, height })
  }

  const stopWindowResize = (event: React.PointerEvent<HTMLButtonElement>) => {
    if (event.currentTarget.hasPointerCapture(event.pointerId)) event.currentTarget.releasePointerCapture(event.pointerId)
    resizeOrigin.current = null
    setWindowResizing(false)
  }

  const closeWindowFor = (appId: AppId) => {
    setOpenApps((current) => current.filter((id) => id !== appId))
    setMinimizedApps((current) => current.filter((id) => id !== appId))
    setRunningApps((current) => current.filter((id) => id !== appId))
    setOpenApp(openApps.find((id) => id !== appId) ?? null)
  }

  const minimizeWindowFor = (appId: AppId) => {
    setOpenApps((current) => current.filter((id) => id !== appId))
    setMinimizedApps((current) => current.includes(appId) ? current : [...current, appId])
    setRunningApps((current) => current.includes(appId) ? current : [...current, appId])
    setOpenApp(openApps.find((id) => id !== appId) ?? null)
  }

  const toggleMaximize = () => {
    setWindowPosition(null)
    setWindowSize(null)
    setWindowMode((mode) => mode === 'maximized' ? 'normal' : 'maximized')
  }

  const toggleFullscreen = () => {
    setWindowPosition(null)
    setWindowSize(null)
    setWindowMode((mode) => mode === 'fullscreen' ? 'normal' : 'fullscreen')
  }

  const runTerminal = async () => {
    const command = terminalLine.trim()
    if (!command) return
    const normalized = command.toLowerCase()

    if (normalized === 'help') setTerminalOutput((lines) => [...lines, '$ help', 'Greycia: help, about, date, time, whoami, hostname, ls, dir, pwd, echo, clear, native status', 'Windows: ipconfig, ipconfig /all, wifi status, wifi networks, wifi list, bluetooth status, system info, list files, task list, winget list, ping google, install chrome', window.greyciaNative ? 'Native mode: connected' : 'Native mode: unavailable (open the Electron app)'])
    else if (normalized === 'about') setTerminalOutput((lines) => [...lines, '$ about', 'Greycia OS - a calm web desktop'])
    else if (normalized === 'date') setTerminalOutput((lines) => [...lines, '$ date', time.toLocaleString()])
    else if (normalized === 'time') setTerminalOutput((lines) => [...lines, '$ time', time.toLocaleTimeString()])
    else if (normalized === 'ls') setTerminalOutput((lines) => [...lines, '$ ls', 'Desktop  Documents  Pictures  Music  Greycia.txt'])
    else if (normalized === 'clear') setTerminalOutput([])
    else if (normalized.startsWith('echo ')) setTerminalOutput((lines) => [...lines, `$ ${command}`, command.slice(5)])
    else {
      const nativeCommands = ['ipconfig', 'ipconfig /all', 'wifi status', 'wifi networks', 'wifi list', 'bluetooth status', 'system info', 'list files', 'dir', 'task list', 'winget list', 'ping google', 'whoami', 'hostname', 'pwd', 'install chrome', 'install google chrome', 'winget install chrome', 'chrome', 'native status']

      if (nativeCommands.includes(normalized)) {
        if (!window.greyciaNative) {
          setTerminalOutput((lines) => [...lines, `$ ${command}`, 'Native mode is unavailable. Open Greycia OS with npm run electron:start.'])
        } else {
          const nativeCommand = ['install chrome', 'install google chrome', 'winget install chrome', 'chrome'].includes(normalized) ? 'install chrome' : normalized
          setTerminalOutput((lines) => [...lines, `$ ${command}`, 'Running native Windows command...'])
          const result = await window.greyciaNative.execute(nativeCommand)
          const output = result.stdout || result.stderr || 'Command completed.'
          setTerminalOutput((lines) => [...lines, output])
        }
      } else {
        setTerminalOutput((lines) => [...lines, `$ ${command}`, `greycia: command not found: ${command}`])
      }
    }
    setTerminalLine('')
  }

  const activeApp = apps.find((app) => app.id === openApp)

  return (
    <main className={`desktop ${darkMode ? 'dark-mode' : ''} ${highContrast ? 'high-contrast' : ''} ${reduceMotion ? 'reduce-motion' : ''}`} style={{ '--accent': accent, '--greycia-scale': uiScale === 'Large' ? '1.12' : uiScale === 'Compact' ? '.92' : '1' } as React.CSSProperties}>
      <header className="topbar">
        <button className="brand" onClick={() => setLauncher(true)} aria-label="Open app launcher">
          <span className="brand-mark"><Command size={15} /></span>
          <strong>Greycia</strong>
        </button>
        {openApp && <span className="active-title">{activeApp?.name}</span>}
        <button className="status-cluster" onClick={() => setControlPanel((value) => !value)}>
          <Wifi size={15} /><Bluetooth size={15} /><span>52%</span>
          <span>{time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hour12: timeFormat === '12-hour' })}</span>
        </button>
      </header>

      {launcher && (
        <section className="launcher">
          <div className="launcher-search"><Search size={18} /><input autoFocus value={launcherQuery} onChange={(event) => setLauncherQuery(event.target.value)} placeholder="Search applications" /></div>
          <div className="launcher-grid">
            {apps.filter((app) => app.name.toLowerCase().includes(launcherQuery.toLowerCase())).map((app) => {
              const Icon = app.icon
              return (
                <button key={app.id} onClick={() => open(app.id)}>
                  <span className="launcher-icon" style={{ '--app-color': app.color } as React.CSSProperties}><Icon /></span>
                  <span>{app.name}</span>
                </button>
              )
            })}
          </div>
        </section>
      )}

      {controlPanel && (
        <aside className="control-panel">
          <div className="control-heading"><strong>Control Center</strong><button className="profile-button" onClick={() => setProfileOpen((value) => !value)} aria-label="Open profile"><CircleUserRound size={28} /></button></div>
          {profileOpen && <div className="profile-card"><span className="profile-avatar"><CircleUserRound size={22} /></span><label><small>Display name</small><input value={displayName} onChange={(event) => setDisplayName(event.target.value)} /></label></div>}
          <div className="quick-controls">
            <button className={wifiEnabled ? 'active' : ''} onClick={async () => {
              const next = !wifiEnabled
              if (window.greyciaNative) await window.greyciaNative.setWifiEnabled(next)
              setWifiEnabled(next)
              setNetworkMessage(next ? 'Wi-Fi enabled' : 'Wi-Fi disabled')
            }}><Wifi /><span>Wi-Fi</span></button>
            <button className={bluetoothEnabled ? 'active' : ''} onClick={async () => {
              const next = !bluetoothEnabled
              if (window.greyciaNative) await window.greyciaNative.setBluetoothEnabled(next)
              setBluetoothEnabled(next)
              setNetworkMessage(next ? 'Bluetooth enabled' : 'Bluetooth disabled')
            }}><Bluetooth /><span>Bluetooth</span></button>
            <button className={darkMode ? 'active' : ''} onClick={() => setDarkMode((value) => !value)}><Moon /><span>Dark</span></button>
          </div>
          <div className="network-devices">
            <div className="network-section-heading"><strong>Nearby Wi-Fi</strong><button onClick={async () => {
              if (!window.greyciaNative) return
              const result = await window.greyciaNative.getWifiNetworks()
              const names = [...result.stdout.matchAll(/^SSID \d+ : (.+)$/gm)].map((match) => match[1].trim()).filter(Boolean)
              setWifiNetworks([...new Set(names)])
            }}>Refresh</button></div>
            {wifiNetworks.length ? wifiNetworks.slice(0, 5).map((ssid) => <button className="device-row" key={ssid} onClick={async () => {
              if (!window.greyciaNative) return
              const password = window.prompt(`Password for ${ssid} (leave empty for open profile):`) ?? ''
              setNetworkMessage(`Connecting to ${ssid}...`)
              const result = await window.greyciaNative.wifiConnect(ssid, password)
              setNetworkMessage(result.stderr || result.stdout || `Connected to ${ssid}`)
            }}><Wifi size={15} /><span>{ssid}</span><strong>Connect</strong></button>) : <small>No networks detected</small>}
          </div>
          <div className="network-devices bluetooth-list">
            <div className="network-section-heading"><strong>Bluetooth devices</strong><button onClick={() => window.greyciaNative?.openBluetoothSettings()}>Pair</button></div>
            {bluetoothDevices.length ? bluetoothDevices.slice(0, 5).map((device) => <div className="device-row" key={device}><Bluetooth size={15} /><span>{device}</span></div>) : <small>No Bluetooth devices detected</small>}
          </div>
          {networkMessage && <div className="network-message">{networkMessage}</div>}
          <label className="slider-row"><Volume2 size={18} /><input type="range" min="0" max="100" value={volume} onChange={(event) => setVolume(Number(event.target.value))} /><span>{volume}%</span></label>
          <label className="slider-row brightness-row"><span className="brightness-icon">◐</span><input type="range" min="50" max="100" value={brightness} onChange={(event) => setBrightness(Number(event.target.value))} /><span>{brightness}%</span></label>
          <div className="panel-notice"><Bell size={18} /><div><strong>Greycia Update</strong><small>System is running smoothly</small></div></div>
        </aside>
      )}

      {openApps.map((windowApp, index) => (
        <section
          key={windowApp}
          className={`window ${windowMode === 'maximized' ? 'maximized' : ''} ${windowMode === 'fullscreen' ? 'fullscreen' : ''} ${windowDragging ? 'dragging' : ''} ${windowResizing ? 'resizing' : ''}`}
          onPointerDown={() => setOpenApp(windowApp)}
          style={openApp === windowApp && windowPosition ? {
            left: windowPosition.x,
            top: windowPosition.y,
            width: windowSize?.width,
            height: windowSize?.height,
            transform: 'none',
          } : openApp === windowApp && windowSize ? { width: windowSize.width, height: windowSize.height } : {
            left: `calc(50% + ${index * 36}px)`,
            top: `calc(50% + ${index * 28}px)`,
            transform: 'translate(-50%, -48%)',
            zIndex: 10 + index,
          }}
        >
          <div className="window-bar" onPointerDown={(event) => { setOpenApp(windowApp); startWindowDrag(event) }} onPointerMove={moveWindow} onPointerUp={stopWindowDrag} onPointerCancel={stopWindowDrag}>
            <div className="traffic"><button className="close" onClick={() => closeWindowFor(windowApp)} aria-label="Close" /><button className="minimize" onClick={() => minimizeWindowFor(windowApp)} aria-label="Minimize" /><button className="maximize" onClick={toggleMaximize} aria-label="Maximize" /></div>
            <strong>{apps.find((app) => app.id === windowApp)?.name}</strong>
            <div className="window-actions">
              <button className="window-fullscreen" onClick={toggleFullscreen} aria-label={windowMode === 'fullscreen' ? 'Exit fullscreen' : 'Enter fullscreen'} title={windowMode === 'fullscreen' ? 'Exit fullscreen' : 'Fullscreen'}>{windowMode === 'fullscreen' ? <Minimize2 size={15} /> : <Maximize2 size={15} />}</button>
              <button className="window-close" onClick={() => closeWindowFor(windowApp)} aria-label="Close window"><X size={16} /></button>
            </div>
          </div>
          <div className="window-content">
            {windowApp === 'files' && <FilesView />}
            {windowApp === 'notes' && <textarea className="notes-editor" value={notes} onChange={(event) => setNotes(event.target.value)} />}
            {windowApp === 'browser' && <BrowserView />}
            {windowApp === 'terminal' && (
              <div className="terminal" onClick={() => document.querySelector<HTMLInputElement>('.terminal-input')?.focus()}>
                {terminalOutput.map((line, index) => <div key={index}>{line}</div>)}
                <div className="terminal-command"><span>~ $</span><input className="terminal-input" value={terminalLine} onChange={(event) => setTerminalLine(event.target.value)} onKeyDown={(event) => event.key === 'Enter' && void runTerminal()} /></div>
              </div>
            )}
            {windowApp === 'settings' && <SettingsView accent={accent} onAccent={setAccent} darkMode={darkMode} onDarkMode={setDarkMode} brightness={brightness} onBrightness={setBrightness} uiScale={uiScale} onUiScale={setUiScale} highContrast={highContrast} onHighContrast={setHighContrast} reduceMotion={reduceMotion} onReduceMotion={setReduceMotion} language={language} onLanguage={setLanguage} timeFormat={timeFormat} onTimeFormat={setTimeFormat} hiddenApps={hiddenApps} onHiddenApps={setHiddenApps} />}
          </div>
          {windowMode === 'normal' && (
            <>
              <button className="resize-handle resize-n" aria-label="Resize top" onPointerDown={(event) => startWindowResize(event, 'n')} onPointerMove={moveWindowResize} onPointerUp={stopWindowResize} onPointerCancel={stopWindowResize} />
              <button className="resize-handle resize-s" aria-label="Resize bottom" onPointerDown={(event) => startWindowResize(event, 's')} onPointerMove={moveWindowResize} onPointerUp={stopWindowResize} onPointerCancel={stopWindowResize} />
              <button className="resize-handle resize-w" aria-label="Resize left" onPointerDown={(event) => startWindowResize(event, 'w')} onPointerMove={moveWindowResize} onPointerUp={stopWindowResize} onPointerCancel={stopWindowResize} />
              <button className="resize-handle resize-e" aria-label="Resize right" onPointerDown={(event) => startWindowResize(event, 'e')} onPointerMove={moveWindowResize} onPointerUp={stopWindowResize} onPointerCancel={stopWindowResize} />
              <button className="resize-handle resize-nw" aria-label="Resize top left" onPointerDown={(event) => startWindowResize(event, 'nw')} onPointerMove={moveWindowResize} onPointerUp={stopWindowResize} onPointerCancel={stopWindowResize} />
              <button className="resize-handle resize-ne" aria-label="Resize top right" onPointerDown={(event) => startWindowResize(event, 'ne')} onPointerMove={moveWindowResize} onPointerUp={stopWindowResize} onPointerCancel={stopWindowResize} />
              <button className="resize-handle resize-sw" aria-label="Resize bottom left" onPointerDown={(event) => startWindowResize(event, 'sw')} onPointerMove={moveWindowResize} onPointerUp={stopWindowResize} onPointerCancel={stopWindowResize} />
              <button className="resize-handle resize-se" aria-label="Resize bottom right" onPointerDown={(event) => startWindowResize(event, 'se')} onPointerMove={moveWindowResize} onPointerUp={stopWindowResize} onPointerCancel={stopWindowResize} />
            </>
          )}
        </section>
      ))}

      <nav className="dock" aria-label="Applications">
        <button className="dock-button launcher-button" onClick={() => setLauncher((value) => !value)}><LayoutGrid /></button>
        {apps.filter((app) => !hiddenApps.includes(app.id)).map((app) => {
          const Icon = app.icon
          return <button key={app.id} className={`dock-button ${runningApps.includes(app.id) ? 'running' : ''} ${openApp === app.id ? 'active' : ''} ${minimizedApps.includes(app.id) ? 'minimized' : ''}`} onClick={() => toggleRunningApp(app.id)} title={app.name}><span style={{ '--app-color': app.color } as React.CSSProperties}><Icon /></span></button>
        })}
        <span className="dock-divider" />
        <button className="dock-button" onClick={() => toggleRunningApp('browser')} title="Browser"><Cloud /></button>
      </nav>
    </main>
  )
}

function FilesView() {
  const [location, setLocation] = useState('Home')
  const [query, setQuery] = useState('')
  const [searchOpen, setSearchOpen] = useState(false)
  const items = [
    { name: 'Desktop', icon: Laptop, type: 'Folder' },
    { name: 'Documents', icon: Folder, type: 'Folder' },
    { name: 'Pictures', icon: Image, type: 'Folder' },
    { name: 'Music', icon: Music2, type: 'Folder' },
    { name: 'Greycia.txt', icon: FileText, type: 'Text file' },
  ]
  const visibleItems = items.filter((item) => item.name.toLowerCase().includes(query.toLowerCase()))
  return (
    <div className="files-app">
      <aside className="files-sidebar">
        <button className={location === 'Home' ? 'selected' : ''} onClick={() => setLocation('Home')}><Home /> Home</button>
        <button className={location === 'Recent' ? 'selected' : ''} onClick={() => setLocation('Recent')}><ClockIcon /> Recent</button>
        <button className={location === 'Computer' ? 'selected' : ''} onClick={() => setLocation('Computer')}><HardDrive /> Computer</button>
        <div className="storage"><div><HardDrive /><strong>Storage</strong></div><span><i /></span><small>64 GB free</small></div>
      </aside>
      <div className="file-area">
        <div className="file-toolbar"><strong>{location}</strong>{searchOpen ? <input className="file-search" autoFocus value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search files" /> : null}<button className="icon-button" onClick={() => setSearchOpen((value) => !value)}><Search size={17} /></button></div>
        <div className="file-grid">
          {visibleItems.length ? visibleItems.map((item) => { const Icon = item.icon; return <button key={item.name} onClick={() => setLocation(item.name)}><span><Icon /></span><strong>{item.name}</strong><small>{item.type}</small></button> }) : <div className="empty-state">No files match your search</div>}
        </div>
      </div>
    </div>
  )
}

function ClockIcon() { return <AppWindow size={16} /> }

function BrowserView() {
  const [address, setAddress] = useState('greycia://welcome')
  const [search, setSearch] = useState('')
  const [page, setPage] = useState('Welcome')
  const navigate = (value: string) => {
    const next = value.trim()
    if (!next) return
    setAddress(next.startsWith('greycia://') ? next : `greycia://search/${encodeURIComponent(next)}`)
    setPage(next.startsWith('greycia://') ? next.replace('greycia://', '') : `Search: ${next}`)
  }
  return (
    <div className="browser-app">
      <div className="browser-url"><button onClick={() => { setAddress('greycia://welcome'); setPage('Welcome') }}><ChevronRight size={16} /></button><input value={address} onChange={(event) => setAddress(event.target.value)} onKeyDown={(event) => event.key === 'Enter' && navigate(address)} /><button onClick={() => navigate(address)}><Search size={15} /></button></div>
      <div className="browser-home">
        {page === 'Welcome' ? (
          <>
            <div className="browser-wordmark"><span><Command /></span><h1>Greycia</h1></div>
            <div className="browser-search"><Search size={18} /><input value={search} onChange={(event) => setSearch(event.target.value)} onKeyDown={(event) => event.key === 'Enter' && navigate(search)} placeholder="Search or enter address" /></div>
            <div className="browser-sites"><button onClick={() => navigate('greycia://workspace')}><span className="site-blue">G</span><small>Workspace</small></button><button onClick={() => navigate('greycia://cloud')}><span className="site-green">C</span><small>Cloud</small></button><button onClick={() => navigate('greycia://notes')}><span className="site-yellow">N</span><small>Notes</small></button></div>
          </>
        ) : <div className="browser-result"><strong>{page}</strong><small>{address}</small><button onClick={() => { setAddress('greycia://welcome'); setPage('Welcome') }}>Back to start</button></div>}
      </div>
    </div>
  )
}

function SettingsView({ accent, onAccent, darkMode, onDarkMode, brightness, onBrightness, uiScale, onUiScale, highContrast, onHighContrast, reduceMotion, onReduceMotion, language, onLanguage, timeFormat, onTimeFormat, hiddenApps, onHiddenApps }: {
  accent: string; onAccent: (color: string) => void; darkMode: boolean; onDarkMode: (value: boolean) => void
  brightness: number; onBrightness: (value: number) => void; uiScale: string; onUiScale: (value: string) => void
  highContrast: boolean; onHighContrast: (value: boolean) => void; reduceMotion: boolean; onReduceMotion: (value: boolean) => void
  language: string; onLanguage: (value: string) => void; timeFormat: string; onTimeFormat: (value: string) => void
  hiddenApps: AppId[]; onHiddenApps: (value: AppId[]) => void
}) {
  const [section, setSection] = useState('Appearance')
  const sections = ['System', 'Account', 'Appearance', 'Brightness', 'Apps', 'Time & Language', 'Accessibility', 'Wi-Fi', 'Bluetooth', 'Notifications', 'Privacy', 'Power']
  const [greyciaWifi, setGreyciaWifi] = useState(() => localStorage.getItem('greycia-wifi') !== 'off')
  const [greyciaBluetooth, setGreyciaBluetooth] = useState(() => localStorage.getItem('greycia-bluetooth') !== 'off')
  const [notifications, setNotifications] = useState(() => localStorage.getItem('greycia-notifications') !== 'off')
  const [location, setLocation] = useState(() => localStorage.getItem('greycia-location') !== 'off')
  const [powerMode, setPowerMode] = useState(() => localStorage.getItem('greycia-power') ?? 'Balanced')
  const [privacyMode, setPrivacyMode] = useState(() => localStorage.getItem('greycia-privacy') ?? 'Standard')

  useEffect(() => { localStorage.setItem('greycia-wifi', greyciaWifi ? 'on' : 'off') }, [greyciaWifi])
  useEffect(() => { localStorage.setItem('greycia-bluetooth', greyciaBluetooth ? 'on' : 'off') }, [greyciaBluetooth])
  useEffect(() => { localStorage.setItem('greycia-notifications', notifications ? 'on' : 'off') }, [notifications])
  useEffect(() => { localStorage.setItem('greycia-location', location ? 'on' : 'off') }, [location])
  useEffect(() => { localStorage.setItem('greycia-power', powerMode) }, [powerMode])
  useEffect(() => { localStorage.setItem('greycia-privacy', privacyMode) }, [privacyMode])

  const colors = [
    ['blue', '#77b7ff'],
    ['green', '#63d6a5'],
    ['pink', '#dd91ad'],
    ['orange', '#dfa66a'],
  ]

  return (
    <div className="settings-app">
      <aside><strong>Greycia Settings</strong>{sections.map((name) => <button key={name} className={section === name ? 'selected' : ''} onClick={() => setSection(name)}>{name}</button>)}</aside>
      <div className="settings-main">
        <h2>{section}</h2>
        {section === 'Appearance' && (
          <>
            <div className="wallpaper-preview"><span /><span /><span /></div>
            <h3>Theme</h3>
            <button className="settings-toggle" onClick={() => onDarkMode(!darkMode)}>{darkMode ? 'Switch to light mode' : 'Switch to dark mode'}</button>
            <h3>Accent color</h3>
            <div className="swatches">{colors.map(([name, color]) => <button key={name} className={`${name} ${accent === color ? 'active' : ''}`} onClick={() => onAccent(color)} aria-label={`${name} accent`} />)}</div>
          </>
        )}
        {section === 'System' && <div className="settings-card-list"><div><strong>Greycia OS</strong><span>Version 1.0</span></div><div><strong>Desktop mode</strong><span>Standalone PWA</span></div><div><strong>Region</strong><span>Local system profile</span></div></div>}
        {section === 'Account' && <div className="settings-card-list"><div><strong>Local profile</strong><span>Managed inside Greycia OS</span></div><div><strong>Cloud sync</strong><span>Disabled until a Greycia account is connected</span></div></div>}
        {section === 'Brightness' && <div className="settings-card-list"><div><strong>Display brightness</strong><label className="settings-slider"><span>{brightness}%</span><input type="range" min="50" max="100" value={brightness} onChange={(event) => onBrightness(Number(event.target.value))} /></label></div><div><strong>Automatic brightness</strong><span>Controlled from this Greycia profile</span></div></div>}
        {section === 'Apps' && <div className="settings-card-list">{apps.map((app) => <div key={app.id}><strong>{app.name}</strong><button className="settings-toggle" onClick={() => onHiddenApps(hiddenApps.includes(app.id) ? hiddenApps.filter((id) => id !== app.id) : [...hiddenApps, app.id])}>{hiddenApps.includes(app.id) ? 'Show in dock' : 'Hide from dock'}</button></div>)}</div>}
        {section === 'Time & Language' && <div className="settings-card-list"><div><strong>Language</strong><div className="segmented"><button className={language === 'Indonesia' ? 'active' : ''} onClick={() => onLanguage('Indonesia')}>Indonesia</button><button className={language === 'English' ? 'active' : ''} onClick={() => onLanguage('English')}>English</button></div></div><div><strong>Time format</strong><div className="segmented"><button className={timeFormat === '24-hour' ? 'active' : ''} onClick={() => onTimeFormat('24-hour')}>24-hour</button><button className={timeFormat === '12-hour' ? 'active' : ''} onClick={() => onTimeFormat('12-hour')}>12-hour</button></div></div></div>}
        {section === 'Accessibility' && <div className="settings-card-list"><div><strong>Interface size</strong><div className="segmented"><button className={uiScale === 'Compact' ? 'active' : ''} onClick={() => onUiScale('Compact')}>Compact</button><button className={uiScale === 'Standard' ? 'active' : ''} onClick={() => onUiScale('Standard')}>Standard</button><button className={uiScale === 'Large' ? 'active' : ''} onClick={() => onUiScale('Large')}>Large</button></div></div><div><button className="settings-toggle" onClick={() => onHighContrast(!highContrast)}>{highContrast ? 'Disable high contrast' : 'Enable high contrast'}</button></div><div><button className="settings-toggle" onClick={() => onReduceMotion(!reduceMotion)}>{reduceMotion ? 'Enable animations' : 'Reduce motion'}</button></div></div>}
        {section === 'Wi-Fi' && <div className="settings-card-list"><div><button className="settings-toggle" onClick={() => setGreyciaWifi((value) => !value)}>{greyciaWifi ? 'Disable Greycia Wi-Fi' : 'Enable Greycia Wi-Fi'}</button><span>Network preferences are controlled by Greycia OS.</span></div><div><strong>Connection mode</strong><span>Automatic</span></div></div>}
        {section === 'Bluetooth' && <div className="settings-card-list"><div><button className="settings-toggle" onClick={() => setGreyciaBluetooth((value) => !value)}>{greyciaBluetooth ? 'Disable Greycia Bluetooth' : 'Enable Greycia Bluetooth'}</button><span>Device pairing stays inside Greycia Settings.</span></div><div><strong>Visibility</strong><span>Ask before pairing</span></div></div>}
        {section === 'Notifications' && <div className="settings-card-list"><div><button className="settings-toggle" onClick={() => setNotifications((value) => !value)}>{notifications ? 'Disable notifications' : 'Enable notifications'}</button><span>Greycia notification center</span></div></div>}
        {section === 'Privacy' && <div className="settings-card-list"><div><strong>Privacy mode</strong><div className="segmented"><button className={privacyMode === 'Standard' ? 'active' : ''} onClick={() => setPrivacyMode('Standard')}>Standard</button><button className={privacyMode === 'Strict' ? 'active' : ''} onClick={() => setPrivacyMode('Strict')}>Strict</button></div></div><div><button className="settings-toggle" onClick={() => setLocation((value) => !value)}>{location ? 'Disable location access' : 'Enable location access'}</button></div></div>}
        {section === 'Power' && (
          <div className="settings-card-list">
            <div>
              <strong>Power profile</strong>
              <div className="segmented">
                <button className={powerMode === 'Balanced' ? 'active' : ''} onClick={() => setPowerMode('Balanced')}>Balanced</button>
                <button className={powerMode === 'Saver' ? 'active' : ''} onClick={() => setPowerMode('Saver')}>Saver</button>
                <button className={powerMode === 'Performance' ? 'active' : ''} onClick={() => setPowerMode('Performance')}>Performance</button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

export default App
