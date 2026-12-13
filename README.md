# 심야 음료점 : 03:14 (NOCTURNE SIP // 03:14)

1인칭 3D 기괴한 공포 음료 타이쿤 웹 게임입니다.
빌드 과정 없이 `public/` 정적 파일만으로 동작하며 **Cloudflare Workers (Static Assets)** 및 **Cloudflare Pages**에 즉시 배포할 수 있습니다.

- 상세 기획서: [`DESIGN.md`](./DESIGN.md)

---

## 조작법

| 키 / 입력 | 기능 |
| :--- | :--- |
| `W` `A` `S` `D` | 부스 내부 이동 |
| `마우스 이동` | 1인칭 시점 회전 (화면 클릭 시 시점 고정) |
| `좌클릭` 또는 `E` | 조준한 장비/레버/컵/트레이와 상호작용 |
| `R` | 야간 근무 수칙 보드 열기/닫기 |
| `ESC` | 일시정지 / 마우스 커서 해제 |

---

## Cloudflare 배포 방법

### 방법 1: Cloudflare Pages 드래그 앤 드롭 (가장 쉬움, 설치 불필요)
1. [Cloudflare Dashboard](https://dash.cloudflare.com) → **Workers & Pages** → **Create** → **Pages** → **Upload assets** 클릭
2. 프로젝트 이름 입력(예: `nocturne-sip-0314`)
3. 이 프로젝트의 **`public` 폴더**를 그대로 드래그 앤 드롭 후 **Deploy site** 클릭

### 방법 2: Cloudflare Workers CLI 배포 (`wrangler.jsonc` 포함)
```bash
npm install
npx wrangler login
npm run deploy
```

### 방법 3: GitHub 연동 자동 배포 (Cloudflare Pages)
1. 이 폴더를 GitHub 저장소에 푸시
2. Cloudflare Dashboard → **Pages** → **Connect to Git**
3. 설정값:
   - **Framework preset**: `None`
   - **Build command**: *(비워둠)*
   - **Build output directory**: `public`

---

## 로컬 테스트 방법

```bash
# 방법 A: Wrangler 로컬 서버
npm run dev

# 방법 B: Node 정적 서버
npx serve public -l 8787

# 방법 C: Python 내장 서버
python -m http.server 8787 --directory public
```
브라우저에서 `http://localhost:8787` 접속 후 플레이할 수 있습니다.
