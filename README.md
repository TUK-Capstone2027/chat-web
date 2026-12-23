# chat-web

사용자가 쓰는 채팅 웹 화면입니다. gateway-server의 gateway(8080)를 호출하고, React와 TypeScript(Vite)로 만듭니다.

아래 명령은 Windows(PowerShell)와 macOS(터미널)에서 같습니다. 다른 곳은 따로 적었습니다.

## 필요한 것

- Node.js 24 이상: 24 또는 26 LTS를 씁니다. CI는 24로 검사합니다(`.nvmrc`).
  - 확인: `node -v`
- VS Code: 레포를 열면 추천 확장(ESLint, Prettier) 설치 알림이 뜹니다. 설치하면 저장할 때 코드 모양이 자동으로 정리됩니다.
- gateway-server의 gateway: 화면에서 API를 부를 때만 필요합니다. 화면을 띄워 보기만 할 때는 없어도 됩니다.

## 처음 한 번

```sh
npm ci
cp .env.example .env
```

- `npm ci`는 `package-lock.json`에 적힌 버전 그대로 설치합니다. 처음 설치할 때와 다른 팀원이 패키지를 바꾼 PR이 머지된 뒤에 씁니다.
- 로컬에서는 `.env` 값을 바꾸지 않아도 됩니다.

## 실행

```sh
npm run dev
```

- 브라우저에서 <http://localhost:5173>을 엽니다. 코드를 저장하면 바로 반영됩니다.
- 포트는 5173으로 고정되어 있습니다(admin-desktop은 5174). 5173이 사용 중이면 다른 포트로 넘어가지 않고 에러로 멈춥니다.
- 끌 때는 터미널에서 `Ctrl+C`를 누릅니다(macOS도 같음).

## 검사와 빌드

| 명령                     | 내용                             |
| ------------------------ | -------------------------------- |
| `npm run lint`           | ESLint 검사                      |
| `npm run format`         | Prettier로 코드 모양 정리        |
| `npx prettier --check .` | 코드 모양 검사만, 파일은 안 바꿈 |
| `npm run build`          | 타입 검사 후 `dist` 폴더에 빌드  |

- CI(build)는 lint, Prettier 검사, build를 차례로 검사합니다. 모두 통과해야 PR을 머지할 수 있습니다.
- Prettier 검사에서 실패하면 `npm run format`을 실행하고 다시 커밋합니다.

## 폴더 구조

| 경로                          | 역할                                    |
| ----------------------------- | --------------------------------------- |
| `src/pages`                   | 화면(페이지)                            |
| `src/components`              | 여러 화면이 같이 쓰는 컴포넌트          |
| `src/api`                     | gateway 호출 (경로는 `config.ts`)       |
| `src/main.tsx`, `src/App.tsx` | 시작점과 최상위 컴포넌트                |
| `src/index.css`               | 전체 기본 스타일                        |
| `public`                      | 빌드할 때 그대로 복사되는 파일(favicon) |
| `vite.config.ts`              | 개발 서버 포트와 gateway proxy 설정     |

## gateway 호출

- 화면 코드는 `src/api/config.ts`의 `API_BASE_URL`(`/api/v1`)로 시작하는 경로를 부릅니다. `http://localhost:8080`처럼 전체 주소를 쓰지 않습니다.
- 개발 서버가 `/api`로 시작하는 요청을 gateway(기본값 `http://localhost:8080`)로 넘깁니다. 브라우저는 5173에만 요청하므로 gateway에 CORS 설정이 없어도 됩니다.
- SSE 스트리밍 응답도 개발 서버를 거쳐 이벤트가 오는 대로 바로 전달됩니다.
- gateway 주소를 바꾸려면 `.env`의 `GATEWAY_URL`을 바꾸고 `npm run dev`를 다시 실행합니다.
- JSON은 camelCase이고, 에러는 `{"code": "...", "message": "..."}` 형식입니다.
- 배포 방식은 아직 정하지 않았습니다. 빌드한 화면을 gateway와 다른 주소에 올리면 넘겨 줄 개발 서버가 없으므로, 그때 같은 주소로 묶거나 gateway에 CORS를 설정합니다.

## 패키지 추가

- `npm install 패키지이름`으로 설치하고, 바뀐 `package.json`과 `package-lock.json`을 같이 커밋합니다.
- 다른 팀원이 패키지를 바꾼 PR이 머지되면 `git pull` 뒤에 `npm ci`를 다시 실행합니다.

## 문제가 생기면

| 증상                                                                    | 원인과 해결                                                                                                                                                |
| ----------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `Port 5173 is already in use`                                           | 다른 프로그램이 5173 포트를 쓰고 있습니다. 확인은 Windows `netstat -ano \| findstr :5173`, macOS `lsof -i :5173`입니다. 그 프로그램을 끄고 다시 실행합니다 |
| API 호출이 `502`이고 터미널에 `http proxy error`                        | gateway가 꺼져 있습니다. gateway-server에서 gateway를 실행합니다                                                                                           |
| 개발자 도구 콘솔에 `CORS policy` 에러                                   | API를 `http://localhost:8080/...`처럼 전체 주소로 불렀습니다. `API_BASE_URL`(`/api/v1`)로 시작하는 경로로 부릅니다                                         |
| `npm ci`가 `package.json and package-lock.json are in sync` 에러로 멈춤 | `package.json`만 바뀌고 lock 파일이 커밋되지 않았습니다. 패키지를 추가한 사람이 lock 파일을 같이 올립니다                                                  |
