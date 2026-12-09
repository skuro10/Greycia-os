const { contextBridge, ipcRenderer } = require('electron')

contextBridge.exposeInMainWorld('greyciaNative', {
  execute: (command) => ipcRenderer.invoke('native:execute', command),
  getWifiStatus: () => ipcRenderer.invoke('native:wifi-status'),
  getWifiNetworks: () => ipcRenderer.invoke('native:wifi-networks'),
  wifiConnect: (ssid, password) => ipcRenderer.invoke('native:wifi-connect', ssid, password),
  wifiDisconnect: () => ipcRenderer.invoke('native:wifi-disconnect'),
  setWifiEnabled: (enabled) => ipcRenderer.invoke('native:wifi-enable', enabled),
  getBluetoothStatus: () => ipcRenderer.invoke('native:bluetooth-status'),
  setBluetoothEnabled: (enabled) => ipcRenderer.invoke('native:bluetooth-enable', enabled),
  openBluetoothSettings: () => ipcRenderer.invoke('native:bluetooth-settings'),
  openExternal: (url) => ipcRenderer.invoke('native:open-external', url),
})
