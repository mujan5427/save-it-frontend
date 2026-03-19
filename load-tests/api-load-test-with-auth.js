/**
 * k6 壓測腳本（含 Bearer Token）- 測試需驗證的 API
 *
 * 使用方式：
 *   BASE_URL=http://api.local K6_ACCESS_TOKEN=your-jwt-token k6 run load-tests/api-load-test-with-auth.js
 *
 * Token 可從 Supabase session 取得（開發/測試環境）。
 */

import http from 'k6/http';
import { check, sleep } from 'k6';

const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';
const ACCESS_TOKEN = __ENV.K6_ACCESS_TOKEN || '';

export const options = {
  vus: 3,
  duration: '30s',
  thresholds: {
    http_req_duration: ['p(95)<2000'],
    http_req_failed: ['rate<0.1'],
  },
};

export default function () {
  if (!ACCESS_TOKEN) {
    console.warn('K6_ACCESS_TOKEN 未設定，跳過需驗證的請求');
    return;
  }

  const base = BASE_URL.replace(/\/$/, '');
  const headers = {
    Accept: 'application/json',
    Authorization: `Bearer ${ACCESS_TOKEN}`,
  };

  const res = http.get(
    `${base}/bookmarks?creator_email=${encodeURIComponent('loadtest@example.com')}`,
    { headers }
  );
  check(res, {
    'bookmarks status 200': (r) => r.status === 200,
  });

  sleep(1);
}
