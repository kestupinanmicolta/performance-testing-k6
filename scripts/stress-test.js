import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate } from 'k6/metrics';

const errorRate = new Rate('errors');

export const options = {
  stages: [
    { duration: '1m', target: 50 },   // Ramp up to 50 users
    { duration: '2m', target: 100 },  // Ramp up to 100 users
    { duration: '1m', target: 200 },  // Ramp up to 200 users
    { duration: '2m', target: 200 },  // Stay at 200 users
    { duration: '1m', target: 0 },    // Ramp down
  ],
  thresholds: {
    http_req_duration: ['p(99)<1000'],  // 99% of requests should be under 1s
    http_req_failed: ['rate<0.05'],     // Error rate should be less than 5%
    errors: ['rate<0.05'],
  },
};

const BASE_URL = 'https://jsonplaceholder.typicode.com';

export default function () {
  // Simulate realistic user behavior
  const endpoints = [
    '/posts',
    '/posts/1',
    '/posts/1/comments',
    '/comments',
    '/users',
  ];

  const endpoint = endpoints[Math.floor(Math.random() * endpoints.length)];
  const res = http.get(`${BASE_URL}${endpoint}`);

  check(res, {
    'status is 200': (r) => r.status === 200,
    'response time < 1000ms': (r) => r.timings.duration < 1000,
  });

  errorRate.add(res.status !== 200);

  sleep(Math.random() * 3 + 1);  // Random sleep between 1-4 seconds
}

export function handleSummary(data) {
  return {
    'utils/stress-test-summary.json': JSON.stringify(data, null, 2),
    stdout: `Stress Test Complete\nTotal Requests: ${data.metrics.http_reqs.values.count}\nFailed: ${(data.metrics.http_req_failed.values.rate * 100).toFixed(2)}%\n`,
  };
}
