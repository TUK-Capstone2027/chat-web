import react from '@vitejs/plugin-react'
import { defineConfig, loadEnv } from 'vite'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // .env에 없거나 비면 로컬 gateway 사용, VITE_ 안 붙여서 빌드 결과에 안 들어감
  const gatewayUrl = loadEnv(mode, process.cwd(), '').GATEWAY_URL || 'http://localhost:8080'

  return {
    plugins: [react()],
    server: {
      // admin-desktop이 5174 사용 -> 5173 고정, 사용 중이면 다른 포트로 안 넘어가고 에러
      port: 5173,
      strictPort: true,
      // /api는 gateway로 넘김, 브라우저 입장에선 같은 주소라 CORS 불필요
      proxy: {
        '/api': gatewayUrl
      }
    }
  }
})
