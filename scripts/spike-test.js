import http from 'k6/http';
import { check, sleep } from 'k6';
import { Rate } from 'k6/metrics';

const errorRate = new Rate('errors');

export const options = {
  stages: [
    { duration: '10s', target: 10 },   // Normal load
    { duration: '5s', target: 500 },   // Spike to 500 users
    { duration: '30s', target: 500 },  // Stay at spike
    { duration: '5s', target: 10 },    // Return to normal
    { duration: '30s', target: 10 },   // Stay at normal
    { duration: '10s', target: 0 },    // Ramp down
  ],
  thresholds: {
    http_req_duration: ['p(95)<2000'],  // 95% under 2s during spike
    http_req_failed: ['rate<0.10'],     // Allow 10% errors during spike
    errors: ['rate<0.10'],
  },
};

const BASE_URL = 'https://jsonplaceholder.typicode.com';

export default function () {
  const res = http.get(`${BASE_URL}/posts`);

  check(res, {
    'status is 200': (r) => r.status === 200,
    'response time acceptable': (r) => r.timings.duration < 2000,
  });

  errorRate.add(res.status !== 200);

  sleep(0.5);  // Short sleep for spike test
}

export function handleSummary(data) {
  return {
    'utils/spike-test-summary.json': JSON.stringify(data, null, 2),
    stdout: `Spike Test Complete\nPeak Users: 500\nTotal Requests: ${data.metrics.http_reqs.values.count}\n`,
  };
}
