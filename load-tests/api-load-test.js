/**
 * k6 壓測腳本 - 對內網 API Server 進行負載測試
 *
 * 使用方式：
 *   # 本機需先安裝 k6: https://k6.io/docs/get-started/installation/
 *
 *   # 指定目標 API base URL（同一內網）
 *   BASE_URL=http://your-api-server:3000 k6 run load-tests/api-load-test.js
 *
 *   # 或使用 -e 傳遞
 *   k6 run -e BASE_URL=http://192.168.1.100:8080 load-tests/api-load-test.js
 *
 *   # 自訂 VU 與執行時間
 *   k6 run --vus 10 --duration 60s -e BASE_URL=http://api.local load-tests/api-load-test.js
 *
 *   # 使用 Docker（無需本機安裝 k6）
 *   docker run --rm -v $(pwd):/scripts grafana/k6 run -e BASE_URL=http://host.docker.internal:3000 /scripts/load-tests/api-load-test.js
 */

import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';

export const options = {
  vus: 5,
  duration: '30s',
  thresholds: {
    http_req_duration: ['p(95)<2000'],
    http_req_failed: ['rate<0.1'],
  },
};

export default function () {
  const base = BASE_URL.replace(/\/$/, '');

  // GET /bookmarks/categories
  const categoriesRes = http.get(`${base}/bookmarks/categories`, {
    headers: { Accept: 'application/json' },
  });
  check(categoriesRes, {
    'categories status 200': (r) => r.status === 200,
  });

  sleep(0.5);

  // GET /bookmarks?creator_email=...
  const bookmarksRes = http.get(
    `${base}/bookmarks?creator_email=${encodeURIComponent('loadtest@example.com')}`,
    { headers: { Accept: 'application/json' } }
  );
  check(bookmarksRes, {
    'bookmarks status ok': (r) => r.status === 200 || r.status === 401,
  });

  sleep(1);
}
