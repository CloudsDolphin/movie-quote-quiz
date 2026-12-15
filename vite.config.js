import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

export default defineConfig({
  plugins: [react()],
  // 使用相对路径，便于打包后放到任意子目录静态托管
  base: './',
  server: {
    host: true, // 允许局域网/手机端通过本机 IP 访问
    port: 5173,
    open: false
  },
  preview: {
    host: true,
    port: 4173
  },
  build: {
    outDir: 'dist',
    assetsDir: 'assets'
  }
})
