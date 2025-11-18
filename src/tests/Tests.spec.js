import { htmlReport } from 'https://raw.githubusercontent.com/benc-uk/k6-reporter/latest/dist/bundle.js';
import { textSummary } from 'https://jslib.k6.io/k6-summary/0.0.1/index.js';
import http from 'k6/http';
import { check } from 'k6';
import { Trend, Rate } from 'k6/metrics';

export const get_duration = new Trend('get_duration', true);
export const status_ok = new Rate('status_ok');

export const options = {
  thresholds: {
    http_req_failed: ['rate<0.25'],
    get_duration: ['p(90)<6800'],
    status_ok: ['rate>0.75']
  },
  stages: [
    { duration: '70s', target: 35 },
    { duration: '70s', target: 63 },
    { duration: '70s', target: 92 }
  ],
  vus: 7
};

export function handleSummary(data) {
  return {
    './src/output/index.html': htmlReport(data),
    stdout: textSummary(data, { indent: ' ', enableColors: true })
  };
}

export default function () {
  const baseUrl = 'https://jsonplaceholder.typicode.com/posts';

  const params = {
    headers: {
      'Content-Type': 'application/json'
    }
  };

  const OK = 200;

  const res = http.get(baseUrl, params);

  get_duration.add(res.timings.duration);

  status_ok.add(res.status === OK);

  check(res, {
    'GET Posts - Status 200': () => res.status === OK,
    'GET Posts - Response is array': () => {
      try {
        return res.status === OK && Array.isArray(res.json());
      } catch (e) {
        return false;
      }
    }
  });
}
