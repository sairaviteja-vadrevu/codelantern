import server from '../../../examples/go-live/server.js?raw'
import nginx from '../../../examples/go-live/shop.conf?raw'
import service from '../../../examples/go-live/myapp.service?raw'
import dockerfile from '../../../examples/go-live/Dockerfile?raw'
import dockerignore from '../../../examples/go-live/dockerignore?raw'
import deploy from '../../../examples/go-live/deploy.yml?raw'
import type { Extra } from './types'

export const goLive: Extra = {
  examples: [
    {
      id: 'server', tab: 'On a server', title: 'An app, a receptionist and a restarter',
      when: 'Use it to put a Node app on your own VPS. Three small files do the work: your app, one for Nginx and one for systemd.',
      packages: ['express'],
      setup: [
        { cmd: 'sudo apt install nginx certbot python3-certbot-nginx', does: 'Add the web server and the certificate tool' },
        { cmd: 'sudo systemctl enable --now myapp', does: 'Put your app in /srv/myapp and the other files where their first line says. This starts the app, now and after every restart' },
        { cmd: 'sudo ln -s /etc/nginx/sites-available/shop.conf /etc/nginx/sites-enabled/', does: 'Switch the site on' },
        { cmd: 'sudo nginx -t && sudo systemctl reload nginx', does: 'Check the file, and use it only if it is fine' },
        { cmd: 'sudo certbot --nginx -d shop.example', does: 'Add HTTPS. Certbot edits the Nginx file for you and renews the certificate' },
      ],
      files: [{ name: 'server.js', code: server }, { name: 'shop.conf', code: nginx }, { name: 'myapp.service', code: service }],
      notes: [
        'The app listens on `127.0.0.1`, so the only way in is through Nginx.',
        '`Restart=on-failure` brings the app back after a crash, two seconds later.',
        'The `SIGTERM` part lets visitors who are halfway through finish before the app stops.',
      ],
      mistake: 'Editing the service file and wondering why nothing changed. Run `sudo systemctl daemon-reload`, then restart the app.',
      check: 'We ran the app and its shutdown. We have not run the Nginx and systemd files, so check yours with nginx -t and systemctl status.',
    },
    {
      id: 'docker', tab: 'Docker', title: 'Pack it once, run it anywhere',
      when: 'Use it when “it works on my machine” keeps happening, or when your platform asks for a container.',
      packages: [],
      setup: [
        { cmd: 'docker build -t shop .', does: 'Pack the app in the current folder and call it shop' },
        { cmd: 'docker run --rm -p 3000:3000 shop', does: 'Run it, then open localhost:3000' },
      ],
      files: [{ name: 'Dockerfile', code: dockerfile }, { name: '.dockerignore', code: dockerignore }],
      notes: [
        'Each line is a layer, and Docker reuses layers that have not changed. That is why the package list is copied before the code.',
        '`HOST=0.0.0.0` is needed here. Inside a container, `127.0.0.1` means the container itself, so nobody outside could reach the app.',
        '`.dockerignore` keeps your passwords and your own `node_modules` out of the image.',
      ],
      mistake: 'Copying a `.env` file into the image. Everyone who can download the image can read it.',
      check: 'We have not built this image as part of our tests. It uses the same server.js as the first tab.',
    },
    {
      id: 'ci', tab: 'GitHub Actions', title: 'Let a robot deploy',
      when: 'Use it once you have deployed by hand a few times. Every push to `main` runs the tests, and goes live only if they pass.',
      packages: [],
      setup: [
        { cmd: 'ssh-keygen -t ed25519 -f deploy_key -N ""', does: 'Make a key just for the robot, and add deploy_key.pub to the server' },
        { cmd: 'gh secret set SSH_KEY < deploy_key', does: 'Store the private half as a GitHub secret' },
        { cmd: 'ssh-keyscan 203.0.113.7 | gh secret set KNOWN_HOSTS', does: 'Store the server’s identity, so the robot cannot be fooled' },
        { cmd: "echo 'deploy ALL=(root) NOPASSWD: /usr/bin/systemctl restart myapp' | sudo tee /etc/sudoers.d/myapp", does: 'On the server, allow this one command without a password' },
      ],
      files: [{ name: 'deploy.yml', code: deploy }],
      notes: [
        'Steps run from top to bottom and stop at the first failure. That is what makes `npm test` a gate.',
        '`npm ci` installs exactly what the lock file says. `npm install` may quietly pick something newer.',
        'The robot may restart one service and nothing else as root.',
      ],
      mistake: 'Having no way back. If a release is bad, run `git revert` and push, and the same robot puts the last good version live.',
      check: 'We checked that this file is valid, but have not run it against a real server.',
    },
  ],
  interview: [
    {
      kind: 'Warm-up', q: 'What is a reverse proxy, and why put one in front of your app?',
      answer: [
        'It is a server that takes every request and passes it to the app behind it. Nginx and Caddy are common ones.',
        'It handles the jobs every site needs, such as HTTPS, compression, static files and limits on size, so the app does not have to. It also lets several apps share one address, and lets me change the app without visitors seeing where it runs.',
      ],
      checking: 'That you can name real jobs it does.',
      trap: 'Mixing it up with a forward proxy. That one works for the visitor. A reverse proxy works for the site.',
      next: 'How does the app learn the visitor’s real address? From the `X-Forwarded-For` header, which you trust only when your own proxy set it.',
    },
    {
      kind: 'Backend', q: 'Visitors see 502 Bad Gateway. What do you do?',
      answer: [
        'A `502` means the front desk works but got no proper answer from the app. So DNS, the firewall and Nginx are fine, and I go straight to the app.',
        'I check whether it is running with `systemctl status`, read its last lines with `journalctl -u myapp`, and make sure it listens on the port Nginx expects.',
        'If it began right after a release, I go back to the last version first and look for the cause afterwards.',
      ],
      checking: 'That you use the error to skip steps, and help visitors before you investigate.',
      trap: 'Restarting Nginx. It is the part that is working.',
      next: 'How is `504` different? The app was reached but took too long, so look for something slow and not something stopped.',
    },
    {
      kind: 'Backend', q: 'How do you release a new version with no downtime?',
      answer: [
        'I keep the old version running until the new one is ready. Start the new one beside it, wait for its health check, send new visitors there, then let the old one finish and stop.',
        'With several servers I do them one at a time, called a **rolling** release. With two full copies I switch all traffic at once, called **blue-green**.',
        'For a while both versions run together, so the database has to suit both.',
      ],
      checking: 'That you remember the database. It is the part that makes this hard.',
      trap: 'Renaming a column in the same release. The old version breaks at once.',
      next: 'So how do you rename a column? Add the new one, write to both, copy the old data, read from the new one, then remove the old one in a later release.',
    },
    {
      kind: 'Backend', q: 'A Docker build takes ten minutes and the image is 2 GB. How do you improve it?',
      answer: [
        'For speed, I copy the package list and install before copying the code. A code change then reuses the installed packages.',
        'For size, I start from a slim image, leave out development packages, and add a `.dockerignore`. If the app needs a build step, I use a **multi-stage build**: one stage has all the tools, and only the result is copied to the final one.',
      ],
      checking: 'That you understand layers, and do not only know commands.',
      trap: 'Deleting files in a later line. They still sit in the earlier layer, so the image stays large.',
      next: 'Is a small image only about disk space? No. It also starts sooner and has fewer programs that could have security holes.',
    },
    {
      kind: 'Backend', q: 'Where do you keep passwords and API keys?',
      answer: [
        'Never in the code. The app reads them from its environment, and they come from a protected place: a secret store, the platform’s settings, or a file on the server that only the app’s user can read.',
        'Each environment gets its own, so a leak in testing does not open production.',
        'If one does get into Git, I replace it straight away. Deleting the line is not enough, because history keeps it.',
      ],
      checking: 'That your first move after a leak is to replace the key.',
      trap: 'Trusting a private repository. Every person and tool with access can read it.',
      next: 'How do you stop it happening again? Scan commits for secrets before they are pushed, and keep `.env` in `.gitignore`.',
    },
  ],
}
