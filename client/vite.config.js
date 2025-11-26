import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    headers: {
      // 移除CSP限制，允许百度地图API正常加载
      'Content-Security-Policy': "script-src 'self' 'unsafe-eval' 'unsafe-inline' blob: *; style-src 'self' 'unsafe-inline' *; img-src 'self' data: blob: *; connect-src 'self' blob: *; font-src 'self' data: blob: *; worker-src 'self' blob: *;"
    }
  }
})
