# k6 API 壓測

對內網另一台 API server 進行負載測試。

## 前置條件

- 安裝 [k6](https://k6.io/docs/get-started/installation/)
  - macOS: `brew install k6`
  - Linux: `sudo apt-get install k6` 或從 [GitHub Releases](https://github.com/grafana/k6/releases) 下載
  - 或使用 Docker（無需本機安裝）：`docker pull grafana/k6`

## 使用方式

### 1. 指定目標 API 網址（同一內網）

```bash
# 使用環境變數
BASE_URL=http://192.168.1.100:8080 k6 run load-tests/api-load-test.js

# 或 pnpm
BASE_URL=http://api.internal.local pnpm run load-test
```

### 2. 自訂 VU 與執行時間

```bash
k6 run --vus 10 --duration 60s -e BASE_URL=http://api.local load-tests/api-load-test.js
```

### 3. 使用 Docker（跨平台、無本機 k6）

```bash
# 內網 API 若在 host 上，用 host.docker.internal（Mac/Win）或 --add-host（Linux）
docker run --rm -v $(pwd):/scripts grafana/k6 run \
  -e BASE_URL=http://host.docker.internal:3000 \
  /scripts/load-tests/api-load-test.js
```

Linux 若 `host.docker.internal` 不可用：

```bash
docker run --rm --add-host=host.docker.internal:host-gateway \
  -v $(pwd):/scripts grafana/k6 run \
  -e BASE_URL=http://host.docker.internal:3000 \
  /scripts/load-tests/api-load-test.js
```

### 4. 需要 Bearer Token 的 API

```bash
BASE_URL=http://api.local K6_ACCESS_TOKEN=your-jwt-token pnpm run load-test:auth
```

## 環境變數

| 變數 | 說明 | 預設 |
|------|------|------|
| `BASE_URL` | 目標 API base URL | `http://localhost:3000` |
| `K6_ACCESS_TOKEN` | 僅用於 `api-load-test-with-auth.js` | 無 |

## 腳本說明

- `api-load-test.js`：基本壓測，含 `/bookmarks/categories`、`/bookmarks`
- `api-load-test-with-auth.js`：需 Bearer token 的端點壓測

可依實際 API 擴充或新增腳本。
