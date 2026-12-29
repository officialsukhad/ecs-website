/** Stands in for the GitHub and Resend APIs, so browser tests never touch the network. */
import { createServer } from 'node:http';

const day = 86_400_000;
const ago = (days) => new Date(Date.now() - days * day).toISOString();
const repo = (name, language, stars, days, extra = {}) => ({
  name,
  language,
  description: `${name} description`,
  stargazers_count: stars,
  forks_count: 0,
  homepage: null,
  pushed_at: ago(days),
  fork: false,
  private: false,
  archived: false,
  ...extra,
});

const routes = {
  '/health': () => ({ ok: true }),
  '/users/officialsukhad/repos': () => [
    repo('safezone', 'TypeScript', 42, 1),
    repo('CPP', 'C++', 3, 9),
    repo('flappy-bird', 'Python', 1, 40),
    repo('a-fork', 'Go', 0, 2, { fork: true }),
  ],
  '/users/officialsukhad/events/public': () => [
    {
      id: '1',
      type: 'PushEvent',
      public: true,
      created_at: ago(1),
      repo: { name: 'officialsukhad/safezone' },
      payload: { ref: 'refs/heads/main' },
    },
  ],
};

createServer((request, response) => {
  const { pathname } = new URL(request.url, 'http://localhost');
  const chunks = [];
  request.on('data', (chunk) => chunks.push(chunk));
  request.on('end', () => {
    let status = 200;
    let body = routes[pathname]?.();
    if (pathname === '/emails') {
      // A message that mentions "bounce" is refused, to exercise the failure path.
      const refused = Buffer.concat(chunks).toString().includes('bounce');
      status = refused ? 500 : 200;
      body = { id: 'test' };
    }
    if (!body) {
      status = pathname.startsWith('/down') ? 503 : 404;
      body = { message: 'unavailable' };
    }
    response.writeHead(status, { 'Content-Type': 'application/json' }).end(JSON.stringify(body));
  });
}).listen(4010, '127.0.0.1');
