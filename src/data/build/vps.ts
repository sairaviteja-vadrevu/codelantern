import setup from '../../../examples/vps/setup.sh?raw'
import health from '../../../examples/vps/health.js?raw'
import worker from '../../../examples/vps/worker.js?raw'
import type { Extra } from './types'

export const vps: Extra = {
  examples: [
    {
      id: 'server', tab: 'New server', title: 'The first ten minutes',
      when: 'Use it straight after renting a server, before you put anything on it. It updates the system, makes a normal user and closes the doors you do not need.',
      packages: [],
      setup: [
        { cmd: 'scp setup.sh root@203.0.113.7:', does: 'Copy the script over. Use your own server’s address' },
        { cmd: 'ssh -t root@203.0.113.7 bash setup.sh', does: 'Run it. It will ask you to choose a password' },
        { cmd: 'ssh deploy@203.0.113.7', does: 'Check that the new user can log in before you close the first window' },
      ],
      files: [{ name: 'setup.sh', code: setup }],
      notes: [
        '`set -euo pipefail` stops the script at the first problem, instead of carrying on with half a setup.',
        'SSH is allowed before the firewall is switched on. The other way round, you lock yourself out.',
        'It expects that you log in as root with a key. Some providers give you a user called `ubuntu` instead, who is already set up.',
      ],
      mistake: 'Closing your only connection before testing the new login. Keep it open until the second one works.',
      check: 'We checked that bash accepts this script, but have not run it on a rented server. Try it on a fresh one with nothing on it.',
    },
    {
      id: 'backend', tab: 'Backend', title: 'Let the server say how it feels',
      when: 'Use it so a monitor can ask “are you all right?” every minute, and tell you before your visitors do.',
      packages: ['express'],
      setup: [
        { cmd: 'npm install express', does: 'Add the package' },
        { cmd: 'npm pkg set type=module', does: 'Let Node use import' },
        { cmd: 'curl localhost:3000/health', does: 'Start health.js, then ask it from the same machine' },
      ],
      files: [{ name: 'health.js', code: health }],
      notes: [
        'A `cpu` value near 1 means every core is busy. Well above 1 means programs are waiting for a turn.',
        '`503` means “not well right now”. Monitors and load balancers understand it without reading the text.',
        '`127.0.0.1` keeps the page private to this machine.',
      ],
      mistake: 'Forgetting about disk space. Logs grow quietly for months, then the database stops on a Sunday.',
    },
    {
      id: 'serverless', tab: 'Serverless', title: 'Skip the server',
      when: 'Use it for small jobs, or for traffic that comes and goes. The platform starts your code when a request arrives. This one is written for Cloudflare Workers.',
      packages: [],
      setup: [
        { cmd: 'npm create cloudflare@latest', does: 'Make a project, then replace its main file with this one' },
        { cmd: 'npx wrangler dev', does: 'Try it on your own computer' },
        { cmd: 'npx wrangler deploy', does: 'Put it online. You need a Cloudflare account' },
      ],
      files: [{ name: 'worker.js', code: worker }],
      notes: [
        'There is no port and no `listen`. You only say what to do with a request.',
        '`Request` and `Response` are the same ones browsers use, so what you know from `fetch` works here.',
        'Nothing you keep in a variable is sure to be there next time. Store it in a database.',
      ],
      mistake: 'Expecting it to be free at any size. It is cheap when quiet, but steady heavy traffic often costs less on a VPS.',
      check: 'Tested by sending it requests in Node. We have not put it online.',
    },
  ],
  interview: [
    {
      kind: 'Warm-up', q: 'What is the difference between a virtual machine and a container?',
      answer: [
        'A virtual machine pretends to be a whole computer, with its own operating system. A container is a program with its own files and limits, sharing the system core of the machine it runs on.',
        'So containers start in moments and take little space, while virtual machines are kept further apart from each other.',
        'They work well together. A common setup is a rented virtual machine that runs several containers.',
      ],
      checking: 'That you know what is shared and what is not.',
      trap: 'Calling a container “a small virtual machine”. It has no system core of its own.',
      next: 'Which would you use to run code from strangers? A virtual machine, because the wall between tenants is stronger.',
    },
    {
      kind: 'Backend', q: 'When would you choose a VPS, a managed platform or serverless?',
      answer: [
        'For a new product with a small team, I would start on a managed platform. Time spent on servers is time not spent on the product.',
        'Serverless suits work that comes in bursts, such as resizing uploads. A VPS makes sense when traffic is steady, when cost matters more than time, or when I need something the platforms do not allow.',
        'I would also ask who gets woken up at night. With a VPS, it is us.',
      ],
      checking: 'That you count people’s time as a cost.',
      trap: 'Recommending what you know best without asking about the team or the traffic.',
      next: 'How would you avoid getting stuck with one provider? Pack the app in a container and use an ordinary PostgreSQL.',
    },
    {
      kind: 'Backend', q: 'A server has become very slow. What do you check?',
      answer: [
        'I look at the four things a machine can run out of. `htop` shows CPU and memory, `df -h` shows disk space, and the logs often show what changed.',
        'High CPU points at busy code. Memory that is full and spilling to disk makes everything slow. If the machine looks calm, the app is probably waiting for something else, such as the database or another service.',
        'Then I ask what changed: a new version, more traffic or a scheduled job.',
      ],
      checking: 'That you have an order to look in, and do not guess.',
      trap: 'Restarting first. It may help, but it also wipes away the evidence.',
      next: 'What does a load average of 8 mean? It depends on the cores. On 8 cores it is full, on 2 cores there is a long queue.',
    },
    {
      kind: 'Backend', q: 'Your app stops every few hours with no error in its log. What could it be?',
      answer: [
        'Probably memory. When Linux runs out, it ends a program at once, so the program has no chance to write anything. The system log does say so: `journalctl -k` and look for “Out of memory”.',
        'If memory climbs steadily until it dies, there is a leak, often a list or cache that only grows. If it jumps, one large job is the cause.',
        'More memory or a restart rule buys time. Then I find what is growing and fix that.',
      ],
      checking: 'That you know where the system writes things down, not only your app.',
      trap: 'Adding an automatic restart and calling it solved.',
      next: 'How do you find a leak? Take two memory snapshots some time apart and compare what grew. In Python, `tracemalloc` does this. In Node, use the memory tab of the Chrome developer tools.',
    },
    {
      kind: 'Backend', q: 'How big a server would you rent for a new app?',
      answer: [
        'A small one, because I do not know yet. One or two cores and 2 GB of memory carry a lot of new products.',
        'I would run a load test with realistic traffic, watch which resource fills first, and leave room for busy hours. Resizing a VPS usually takes a few minutes, so a wrong first guess is cheap.',
      ],
      checking: 'That you measure, and know the first choice can be changed.',
      trap: 'Planning for a million users before there are a hundred.',
      next: 'What is harder to change later? The region, because the data has to move, and disks, which usually grow but do not shrink.',
    },
  ],
}
