// Zwischenablage ohne zusätzliche Pakete: Windows `clip`, macOS `pbcopy`. Alle Werte sind ASCII.
import { spawn } from 'node:child_process'

export function copy(text: string, platform: NodeJS.Platform = process.platform): Promise<void> {
  const cmd = platform === 'win32' ? ['clip'] : platform === 'darwin' ? ['pbcopy'] : null
  if (!cmd) return Promise.reject(new Error(`Clipboard is not supported on ${platform}`))
  return new Promise((resolve, reject) => {
    const p = spawn(cmd[0], cmd.slice(1), { stdio: ['pipe', 'ignore', 'ignore'], windowsHide: true })
    const timer = setTimeout(() => { p.kill(); reject(new Error('Clipboard timed out')) }, 5000)
    p.once('error', e => { clearTimeout(timer); reject(e) })
    p.once('close', code => { clearTimeout(timer); code === 0 ? resolve() : reject(new Error(`Clipboard exited with ${code}`)) })
    p.stdin.end(text)
  })
}
