/**
 * k6 壓測腳本 - 對內網 API Server 進行負載測試
 *
 * 這版重點：
 * 1) 量化 QPS：k6 會輸出 `http_reqs/s`（實際達成的 QPS）
 * 2) 追蹤 P2024：若回應 body/JSON 內包含字串 `P2024`，會累加到自訂 metric
 *
 * 常用參數（以環境變數控制）：
 * - `BASE_URL`：目標 API base URL（預設 `http://localhost:3000`）
 * - `ENDPOINTS`：要打哪些端點，逗號分隔，預設 `bookmarks`
 *   - 支援：`bookmarks`、`categories`、`bookmarks,categories`
 * - `LOAD_MODE`：`ramp`（預設）或 `constant`
 * - `DURATION`：測試總時間（預設 `60s`）
 * - `STAGES`：僅 `ramp` 模式使用，格式 `duration:target` 逗號分隔
 *   - 例：`30s:50,30s:100,30s:200,30s:300`
 * - `THINK_TIME`：每個 iteration 後的等待（預設 `0`，要更接近真實可改 0.5~1）
 *
 * QPS 探測（ramp）：
 * - BASE_URL=http://api.local LOAD_MODE=ramp DURATION=60s k6 run load-tests/api-load-test.js
 *
 * 固定 QPS（constant-arrival-rate）：
 * - BASE_URL=http://api.local LOAD_MODE=constant TARGET_RATE=50 DURATION=60s k6 run load-tests/api-load-test.js
 *
 * 帶 Token（Bearer）：
 * - 需要驗證的 API 請設定 `K6_ACCESS_TOKEN=your-jwt-token`
 * - 未設定時會跳過需驗證的請求
 */

import http from 'k6/http';
import { check, sleep } from 'k6';
import { Counter, Rate, Trend } from 'k6/metrics';

const BASE_URL = __ENV.BASE_URL || 'http://localhost:3000';
const ACCESS_TOKEN = __ENV.K6_ACCESS_TOKEN || '';
const ENDPOINTS = (__ENV.ENDPOINTS || 'bookmarks')
  .split(',')
  .map((s) => s.trim())
  .filter(Boolean);

const THINK_TIME = Number(__ENV.THINK_TIME || 0);

const LOAD_MODE = __ENV.LOAD_MODE || 'ramp'; // 'ramp' | 'constant'
const DURATION = __ENV.DURATION || '60s';
const STAGES_ENV = __ENV.STAGES; // ramp only, e.g. "30s:50,30s:100"

// 用 k6 找 QPS：k6 會輸出 `http_reqs/s`，你需要用輸出結果判斷實際吞吐上限。
const START_RATE = Number(__ENV.START_RATE || 5); // ramp only
const MAX_RATE = Number(__ENV.MAX_RATE || 100); // ramp only
const RAMP_STEPS = Number(__ENV.RAMP_STEPS || 5); // ramp only
const STEP_DURATION_ENV = __ENV.STEP_DURATION; // ramp only (optional)

const TARGET_RATE = Number(__ENV.TARGET_RATE || 50); // constant only
const TIME_UNIT = __ENV.TIME_UNIT || '1s';

const PRE_ALLOCATED_VUS = Number(__ENV.PREALLOCATED_VUS || 50);
const MAX_VUS = Number(__ENV.MAX_VUS || 200);

const p2024Errors = new Counter('p2024_errors');
const http5xx = new Counter('http_5xx');
const http401 = new Rate('http_401');
const responseSizeBytes = new Trend('response_size_bytes');

function mentionsP2024(res) {
  if (res.body && res.body.includes('P2024')) return true;
  // 若後端回傳 JSON 錯誤物件（或包在 message 裡），嘗試解析。
  if (res.status >= 500) {
    try {
      const j = res.json();
      return JSON.stringify(j).includes('P2024');
    } catch (e) {
      // 非 JSON 時忽略
    }
  }
  return false;
}

function parseK6DurationToSeconds(d) {
  // 支援：number(s|m|h|ms) 格式（例如 12s, 1m, 1500ms）
  const m = String(d)
    .trim()
    .match(/^(\d+(?:\.\d+)?)(ms|s|m|h)$/);
  if (!m) return null;
  const value = Number(m[1]);
  const unit = m[2];
  const mult =
    unit === 'ms' ? 0.001 : unit === 's' ? 1 : unit === 'm' ? 60 : 3600;
  return value * mult;
}

function formatSecondsAsK6Duration(seconds) {
  const s = Math.max(0.1, seconds);
  // k6 duration 通常以整秒/毫秒表達都可；這裡用整秒避免不必要小數。
  const rounded = Math.max(1, Math.round(s));
  return `${rounded}s`;
}

function parseStages(stagesEnv) {
  if (!stagesEnv || !String(stagesEnv).trim()) return null;
  const items = String(stagesEnv)
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean);

  const parsed = [];
  for (const item of items) {
    const m = item.match(/^([^:]+):(\d+)$/);
    if (!m) return null;
    const duration = m[1].trim();
    const target = Number(m[2]);
    if (!duration || !Number.isFinite(target) || target < 0) return null;
    parsed.push({ duration, target });
  }
  return parsed.length > 0 ? parsed : null;
}

const STEP_DURATION = (() => {
  if (STEP_DURATION_ENV) return STEP_DURATION_ENV;
  const totalSeconds = parseK6DurationToSeconds(DURATION);
  if (totalSeconds === null) return '12s';
  const perStep = totalSeconds / Math.max(1, RAMP_STEPS);
  return formatSecondsAsK6Duration(perStep);
})();

const RAMP_STAGES = (() => {
  const fromEnv = parseStages(STAGES_ENV);
  if (fromEnv) return fromEnv;
  if (STAGES_ENV) {
    console.warn(
      `STAGES 格式錯誤（收到: "${STAGES_ENV}"），改用 START_RATE/MAX_RATE/RAMP_STEPS 自動產生`,
    );
  }
  const stages = [];
  for (let i = 0; i < RAMP_STEPS; i++) {
    const target =
      START_RATE +
      Math.round(((MAX_RATE - START_RATE) * (i + 1)) / RAMP_STEPS);
    stages.push({ target, duration: STEP_DURATION });
  }
  return stages;
})();

function getEndpoints(base) {
  const baseNoSlash = base.replace(/\/$/, '');
  const endpoints = [];

  if (ENDPOINTS.includes('categories')) {
    endpoints.push({
      label: 'GET /bookmarks/categories',
      url: `${baseNoSlash}/bookmarks/categories`,
      headers: { Accept: 'application/json' },
    });
  }

  if (ENDPOINTS.includes('bookmarks')) {
    endpoints.push({
      label: 'GET /bookmarks',
      url: `${baseNoSlash}/bookmarks`,
      headers: { Accept: 'application/json' },
    });
  }

  return endpoints;
}

export const options = {
  scenarios:
    LOAD_MODE === 'constant'
      ? {
          load: {
            executor: 'constant-arrival-rate',
            duration: DURATION,
            timeUnit: TIME_UNIT,
            rate: TARGET_RATE,
            preAllocatedVUs: PRE_ALLOCATED_VUS,
            maxVUs: MAX_VUS,
          },
        }
      : {
          load: {
            executor: 'ramping-arrival-rate',
            timeUnit: TIME_UNIT,
            startRate: START_RATE,
            preAllocatedVUs: PRE_ALLOCATED_VUS,
            maxVUs: MAX_VUS,
            stages: RAMP_STAGES,
          },
        },
  thresholds: {
    http_req_duration: ['p(95)<400'],
    http_req_failed: ['rate<0.1'],
    // 禁止 401：只要出現任何 401，就讓測試失敗
    http_401: ['rate==0'],
    // 同步確保 check 成功率必須是 100%（避免漏掉任何非預期狀態）
    'checks{check:"response status ok (200)"}': ['rate==1'],
  },
};

export default function () {
  if (!ACCESS_TOKEN) {
    console.warn('K6_ACCESS_TOKEN 未設定，跳過需驗證的請求');
    return;
  }

  const base = BASE_URL.replace(/\/$/, '');
  const endpoints = getEndpoints(base);
  const authHeaders = {
    Authorization: `Bearer ${ACCESS_TOKEN}`,
  };

  for (const e of endpoints) {
    const res = http.get(e.url, { headers: { ...e.headers, ...authHeaders } });
    responseSizeBytes.add(res.body ? res.body.length : 0);

    // 401 禁止：用 Rate metric 統計是否出現
    http401.add(res.status === 401);

    check(res, {
      'response status ok (200)': (r) => r.status === 200,
    });

    if (res.status >= 500) {
      http5xx.add(1);
    }

    if (mentionsP2024(res)) {
      p2024Errors.add(1);
    }
  }

  if (THINK_TIME > 0) sleep(THINK_TIME);
}
