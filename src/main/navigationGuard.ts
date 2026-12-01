import type { WebContents } from 'electron'

/**
 * Navigation guard for the app window. The renderer is our own bundled UI and never
 * needs to leave it: it has no external links and never opens popups (release pages
 * go through `shell.openExternal` in main, allow-listed in ipc.ts). So any attempt to
 * navigate elsewhere, open a window, or attach a <webview> is treated as hostile and
 * blocked — defense in depth on top of sandbox + contextIsolation, so a renderer
 * compromise can't pull remote content into a window that holds the preload bridge.
 */

/**
 * Whether `target` is the app's own page. `appUrl` is the URL the window loaded:
 * the electron-vite dev server in dev (same origin = internal, so HMR reloads keep
 * working) or the bundled `index.html` as a file:// URL in prod (only that exact
 * file is internal; hash/query changes are fine). Unparseable URLs are external.
 */
export function isInternalUrl(target: string, appUrl: string): boolean {
  let t: URL
  let a: URL
  try {
    t = new URL(target)
    a = new URL(appUrl)
  } catch {
    return false
  }
  if (a.protocol === 'file:') return t.protocol === 'file:' && t.pathname === a.pathname
  if (a.protocol === 'http:' || a.protocol === 'https:') return t.origin === a.origin
  return false
}

/** Wires the guard into a window's webContents. `appUrl` as in isInternalUrl. */
export function guardNavigation(contents: WebContents, appUrl: string): void {
  const block = (event: { preventDefault(): void }, url: string): void => {
    if (isInternalUrl(url, appUrl)) return
    event.preventDefault()
    console.warn(`[engram] blocked navigation to ${url}`)
  }
  contents.on('will-navigate', block)
  contents.on('will-redirect', block)
  contents.on('will-attach-webview', (event) => event.preventDefault())
  contents.setWindowOpenHandler(({ url }) => {
    console.warn(`[engram] blocked window.open to ${url}`)
    return { action: 'deny' }
  })
}
