import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate } from 'k6/metrics';

const errorRate = new Rate('errors');

export const options = {
  stages: [
    { duration: '5m', target: 50 },   // Ramp up
    { duration: '30m', target: 50 },  // Sustained load for 30 minutes
    { duration: '5m', target: 0 },    // Ramp down
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'],
    http_req_failed: ['rate<0.01'],
    errors: ['rate<0.01'],
  },
};

const BASE_URL = 'https://jsonplaceholder.typicode.com';

export default function () {
  const endpoints = ['/posts', '/comments', '/users', '/albums', '/photos'];
  const endpoint = endpoints[Math.floor(Math.random() * endpoints.length)];

  const res = http.get(`${BASE_URL}${endpoint}`);

  check(res, {
    'status is 200': (r) => r.status === 200,
    'response time < 500ms': (r) => r.timings.duration < 500,
  });

  errorRate.add(res.status !== 200);

  sleep(Math.random() * 2 + 1);
}

export function handleSummary(data) {
  return {
    'utils/soak-test-summary.json': JSON.stringify(data, null, 2),
    stdout: `Soak Test Complete\nDuration: 40 minutes\nTotal Requests: ${data.metrics.http_reqs.values.count}\n`,
  };
}
