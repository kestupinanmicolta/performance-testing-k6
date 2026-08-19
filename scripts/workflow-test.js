import http from 'k6/http';
import { check, group, sleep } from 'k6';

export const options = {
  vus: 10,
  duration: '30s',
};

const BASE_URL = 'https://jsonplaceholder.typicode.com';

export default function () {
  group('API Workflow', () => {
    // Get all posts
    group('Get All Posts', () => {
      const postsRes = http.get(`${BASE_URL}/posts`);
      check(postsRes, {
        'status is 200': (r) => r.status === 200,
        'returns array': (r) => Array.isArray(r.json()),
      });
    });

    sleep(1);

    // Get single post
    group('Get Single Post', () => {
      const postRes = http.get(`${BASE_URL}/posts/1`);
      check(postRes, {
        'status is 200': (r) => r.status === 200,
        'has title': (r) => r.json().title !== undefined,
      });
    });

    sleep(1);

    // Get post comments
    group('Get Post Comments', () => {
      const commentsRes = http.get(`${BASE_URL}/posts/1/comments`);
      check(commentsRes, {
        'status is 200': (r) => r.status === 200,
        'returns comments': (r) => Array.isArray(r.json()),
      });
    });

    sleep(1);

    // Create post
    group('Create Post', () => {
      const payload = JSON.stringify({
        title: 'Performance Test Post',
        body: 'This post was created during performance testing',
        userId: 1,
      });

      const createRes = http.post(`${BASE_URL}/posts`, payload, {
        headers: { 'Content-Type': 'application/json' },
      });

      check(createRes, {
        'status is 201': (r) => r.status === 201,
        'has id': (r) => r.json().id !== undefined,
      });
    });

    sleep(1);
  });
}
