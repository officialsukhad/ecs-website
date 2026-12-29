export const profile = {
  headline: 'I write software, and I know the servers it runs on.',
  roles: ['Software developer', 'Competitive programmer', 'Server administrator'],
  intro: [
    'I’m a developer who works on both sides of a deploy. I build web applications in TypeScript, solve problems in C++ and Python, and I have spent a lot of time looking after the Linux machines that software depends on.',
    'I got into infrastructure through Minecraft: setting up servers, routing players through proxies, tuning performance and fixing things when they broke. That experience still shapes how I write code. I think about how something will be deployed, monitored and recovered while I am building it.',
  ],
  interests: [
    { title: 'Software engineering', detail: 'Clear, maintainable applications from interface to database.' },
    { title: 'Problem solving', detail: 'Data structures, algorithms and competitive programming.' },
    { title: 'System design', detail: 'How services fit together, and how they fail.' },
    { title: 'Networking & security', detail: 'Routing, DNS, proxies and sensible hardening.' },
  ],
  focus: [
    'Building SafeZone, a community safety platform',
    'Advanced data structures and algorithms',
    'Networking fundamentals and DevOps',
  ],
  stack: [
    'C',
    'C++',
    'Python',
    'JavaScript',
    'TypeScript',
    'React',
    'Next.js',
    'Node.js',
    'PostgreSQL',
    'Linux',
    'Docker',
  ],
} as const;
