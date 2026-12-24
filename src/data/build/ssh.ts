import config from '../../../examples/ssh/config?raw'
import keysOnly from '../../../examples/ssh/10-keys-only.conf?raw'
import run from '../../../examples/ssh/run.js?raw'
import type { Extra } from './types'

export const ssh: Extra = {
  examples: [
    {
      id: 'laptop', tab: 'Your laptop', title: 'Give your servers short names',
      when: 'Use it as soon as you have one server. You stop typing addresses, and every tool that uses SSH understands the short name too.',
      packages: [],
      setup: [
        { cmd: 'nano ~/.ssh/config', does: 'Open the file, or create it, and paste this in' },
        { cmd: 'ssh shop', does: 'Log in with the short name' },
        { cmd: 'ssh -N shop-db', does: 'Open only the tunnel, with no prompt. Then point your database tool at localhost:5433' },
      ],
      files: [{ name: 'config', code: config }],
      notes: [
        '`scp`, `rsync` and `git` read the same file, so `scp notes.txt shop:` works as well.',
        '`LocalForward` is a **tunnel**. The database stays closed to the internet, and only people with a key can reach it.',
        '`IdentitiesOnly` offers just this key. With many keys, a server may turn you away before the right one is tried.',
      ],
      mistake: 'Opening port 5432 on the firewall to look at the data. The tunnel does the same without letting strangers in.',
      check: 'Checked by asking OpenSSH how it reads this file.',
    },
    {
      id: 'server', tab: 'The server', title: 'Accept keys, not passwords',
      when: 'Use it once your key works. After this, bots can guess passwords all day and get nowhere.',
      packages: [],
      setup: [
        { cmd: 'sudo nano /etc/ssh/sshd_config.d/10-keys-only.conf', does: 'On the server, create this file' },
        { cmd: 'sudo sshd -t', does: 'Check it for mistakes. No output means it is fine' },
        { cmd: 'sudo systemctl reload ssh', does: 'Use the new rules. Connections already open stay open' },
      ],
      files: [{ name: '10-keys-only.conf', code: keysOnly }],
      notes: [
        'The number in the name matters. Files are read in order and the first answer wins, so `10` beats a provider’s `50-cloud-init.conf`.',
        '`AllowUsers` is a guest list. Anybody not on it is turned away, even with a key.',
        '`deploy` must be able to use `sudo` before you close the root login.',
      ],
      mistake: 'Reloading with only one window open. Keep it, and test a new login from a second window.',
      check: 'Checked by asking OpenSSH how it reads this file. The commands are for Ubuntu and Debian.',
    },
    {
      id: 'backend', tab: 'From code', title: 'Run a command on a server',
      when: 'Use it when a program has to do what you do by hand, such as a tool that checks ten servers. For one deploy, a plain `ssh` command is simpler.',
      packages: ['ssh2'],
      setup: [
        { cmd: 'npm install ssh2', does: 'Add the package' },
        { cmd: 'npm pkg set type=module', does: 'Let Node use import' },
        { cmd: 'ssh-keygen -lf /etc/ssh/ssh_host_ed25519_key.pub', does: 'Run this on the server to see its fingerprint, the part starting with SHA256' },
      ],
      files: [{ name: 'run.js', code: run }],
      notes: [
        'The **fingerprint** proves it is your server. Your terminal asks about it on the first visit. A program has to be told.',
        'An exit code of `0` means the command worked. Anything else is a failure, even if it printed something.',
        'Give the program its own key, so you can remove it without locking yourself out.',
      ],
      mistake: 'Building the command from something a visitor typed. They could add a second command of their own.',
      check: 'Tested against a practice SSH server.',
    },
  ],
  interview: [
    {
      kind: 'Warm-up', q: 'How does logging in with an SSH key work?',
      answer: [
        'I have two matching files. The server keeps my public key in `authorized_keys`, and the private key never leaves my laptop.',
        'When I connect, my laptop signs a piece of data that is unique to this connection. The server checks the signature with my public key. Only the matching private key could have made it, so I am in.',
        'Nothing worth stealing is sent. A recorded signature is useless for the next connection.',
      ],
      checking: 'That you know the private key is never sent.',
      trap: 'Saying the key encrypts the session. It proves who you are. The session uses a separate key, agreed fresh each time.',
      next: 'Why add a passphrase? It locks the file itself, so a stolen laptop is not a stolen key.',
    },
    {
      kind: 'Backend', q: 'You get “Permission denied (publickey)”. How do you find the cause?',
      answer: [
        'I run `ssh -v` and read which keys are offered. Often it is the wrong key or the wrong user name.',
        'If the right key is offered and refused, I look at the server. The public key must be in that user’s `authorized_keys`, and the files must not be writable by others, or SSH ignores them. The folder should be `700` and the file `600`.',
        'The server’s own log says why: `journalctl -u ssh`.',
      ],
      checking: 'That you check your side, then the server, with evidence from each.',
      trap: 'Turning password login back on to get in. That removes the protection for everyone.',
      next: 'What if you are locked out completely? Most providers have a console in the browser that works without SSH.',
    },
    {
      kind: 'Backend', q: 'How would you secure SSH on a new server?',
      answer: [
        'Keys only, no root login, and a short list of allowed users. Then automatic updates and a firewall that opens only what is needed.',
        'For a company I would go further: allow SSH only from a VPN or one entry server, and give each person their own key so access can be removed one at a time.',
      ],
      checking: 'That you know which steps matter most.',
      trap: 'Starting with “change the port”. It makes the logs quieter, but it stops nobody who is serious.',
      next: 'How do you manage keys for fifty people? Use short-lived SSH certificates, so access runs out by itself.',
    },
    {
      kind: 'Backend', q: 'Your database is not open to the internet. How do you look at it from your laptop?',
      answer: [
        'With an SSH tunnel: `ssh -N -L 5433:localhost:5432 deploy@server`. My laptop listens on 5433, and SSH carries everything to port 5432 on the server.',
        'The database only ever sees a visitor from its own machine. I would log in with a read-only user, so a slip of the hand cannot change anything.',
      ],
      checking: 'That you can reach private things without making them public.',
      trap: 'Opening the port “just for a minute”. Bots find open databases quickly, and people forget to close them.',
      next: 'In that command, whose `localhost` is it? The server’s. The name is looked up at the far end of the tunnel.',
    },
    {
      kind: 'Backend', q: 'A colleague leaves, or loses a laptop. What do you do about SSH?',
      answer: [
        'I remove their public key from `authorized_keys` on every server. From then on the private key opens nothing.',
        'I also end sessions that are still open, because removing a key does not disconnect anyone. Then I check the logs for logins since the laptop went missing, and change any shared passwords or tokens that were on it.',
      ],
      checking: 'That you think of open sessions and other secrets, not only the key.',
      trap: 'Discovering that everybody shares one key. Then you have to replace it for the whole team.',
      next: 'How do you do it on a hundred servers? Keep the list of keys in one place and let a tool such as Ansible apply it.',
    },
  ],
}
