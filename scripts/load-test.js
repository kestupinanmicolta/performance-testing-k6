import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate, Trend } from 'k6/metrics';

const errorRate = new Rate('errors');
const duration = new Trend('custom_duration');

export const options = {
  stages: [
    { duration: '30s', target: 20 },  // Ramp up
    { duration: '1m', target: 20 },   // Stay at 20 users
    { duration: '30s', target: 0 },   // Ramp down
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'],  // 95% of requests should be under 500ms
    http_req_failed: ['rate<0.01'],    // Error rate should be less than 1%
    errors: ['rate<0.01'],
  },
};

const BASE_URL = 'https://jsonplaceholder.typicode.com';

export default function () {
  // GET request
  const getRes = http.get(`${BASE_URL}/posts`);
  check(getRes, {
    'GET status is 200': (r) => r.status === 200,
    'GET response time < 500ms': (r) => r.timings.duration < 500,
  });
  errorRate.add(getRes.status !== 200);
  duration.add(getRes.timings.duration);

  sleep(1);

  // POST request
  const payload = JSON.stringify({
    title: 'Test Post',
    body: 'This is a test post for load testing',
    userId: 1,
  });

  const postRes = http.post(`${BASE_URL}/posts`, payload, {
    headers: { 'Content-Type': 'application/json' },
  });

  check(postRes, {
    'POST status is 201': (r) => r.status === 201,
    'POST response time < 500ms': (r) => r.timings.duration < 500,
  });
  errorRate.add(postRes.status !== 201);
  duration.add(postRes.timings.duration);

  sleep(1);

  // GET single resource
  const singleRes = http.get(`${BASE_URL}/posts/1`);
  check(singleRes, {
    'GET single status is 200': (r) => r.status === 200,
    'GET single response time < 500ms': (r) => r.timings.duration < 500,
  });
  errorRate.add(singleRes.status !== 200);
  duration.add(singleRes.timings.duration);

  sleep(1);
}

export function handleSummary(data) {
  return {
    'utils/load-test-summary.json': JSON.stringify(data, null, 2),
    stdout: textSummary(data, { indent: ' ', enableColors: true }),
  };
}

function textSummary(data, options) {
  let summary = '\n=== LOAD TEST SUMMARY ===\n\n';
  summary += `Total Requests: ${data.metrics.http_reqs.values.count}\n`;
  summary += `Failed Requests: ${data.metrics.http_req_failed.values.rate * 100}%\n`;
  summary += `Avg Response Time: ${data.metrics.http_req_duration.values.avg.toFixed(2)}ms\n`;
  summary += `P95 Response Time: ${data.metrics.http_req_duration.values['p(95)'].toFixed(2)}ms\n`;
  summary += `Max Response Time: ${data.metrics.http_req_duration.values.max.toFixed(2)}ms\n`;
  return summary;
}
