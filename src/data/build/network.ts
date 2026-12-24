import chat from '../../../examples/network/chat.js?raw'
import chatServer from '../../../examples/network/chat-server.js?raw'
import tcp from '../../../examples/network/tcp-server.js?raw'
import type { Extra } from './types'

export const network: Extra = {
  examples: [
    {
      id: 'frontend', tab: 'Frontend', title: 'Keep a line open',
      when: 'Use a **WebSocket** when the server has news at any moment: chat, live scores, two people editing one page.',
      packages: [],
      setup: [{ cmd: "openChat('ws://localhost:3000', console.log)", does: 'Start the server from the Backend tab, then call this from your page. Browsers already include WebSocket' }],
      files: [{ name: 'chat.js', code: chat }],
      notes: [
        'Phones change networks and laptops sleep, so the line will drop. The `onclose` part opens a new one.',
        'The wait doubles each time. That gives a struggling server room to recover.',
        'Use `wss://` on a real site. It is the encrypted kind, like `https://`.',
      ],
      mistake: 'Assuming nothing was missed while the line was down. After reconnecting, fetch what you missed.',
      check: 'Tested by stopping the server mid-chat and starting it again.',
    },
    {
      id: 'backend', tab: 'Backend', title: 'Pass messages to everyone',
      when: 'This is the other end of the line. Each visitor keeps one connection open, and the server can write to all of them.',
      packages: ['ws'],
      setup: [
        { cmd: 'npm install ws', does: 'Add the package' },
        { cmd: 'npm pkg set type=module', does: 'Let Node use import' },
        { cmd: 'node chat-server.js', does: 'Start it on port 3000' },
      ],
      files: [{ name: 'chat-server.js', code: chatServer }],
      notes: [
        '`server.clients` is everyone connected to this one server. With two servers, you need something between them, such as Redis, to pass messages across.',
        'Messages are cut to 500 letters. Never trust the size of what strangers send.',
        'The `error` listener matters. Without it, one broken connection can stop the whole program.',
      ],
      mistake: 'Forgetting to check who is connecting. A real chat needs a login check before it accepts the line.',
    },
    {
      id: 'tcp', tab: 'Plain TCP', title: 'Look underneath',
      when: 'You will rarely write this at work. Do it once, because HTTP, databases and SSH are all built on it.',
      packages: [],
      setup: [
        { cmd: 'node tcp-server.js', does: 'Start it on port 4000. Node has TCP built in' },
        { cmd: 'nc localhost 4000', does: 'In a second terminal, connect and type a line' },
      ],
      files: [{ name: 'tcp-server.js', code: tcp }],
      notes: [
        'TCP is a stream of letters, not a list of messages. One message may arrive in two pieces, or two in one piece.',
        'So every protocol needs a way to say “this is the end”. Here it is a new line. HTTP often sends the length first.',
      ],
      mistake: 'Treating each `data` event as one message. It works on your laptop and breaks on a real network.',
      check: 'Tested by sending one line in two pieces.',
    },
  ],
  interview: [
    {
      kind: 'Warm-up', q: 'TCP or UDP: how do you choose?',
      answer: [
        'TCP makes sure everything arrives, in order. It pays for that with extra trips and waiting. UDP sends and moves on.',
        'If a missing piece ruins the result, I choose TCP: pages, payments, files. If a late piece is worthless, I choose UDP: voice, video calls, fast games.',
      ],
      checking: 'That you choose by what the app needs, not by which one is “better”.',
      trap: 'Saying “UDP is faster” and leaving it there. It is quicker because it promises less.',
      next: 'What does HTTP/3 use? QUIC, which runs over UDP and adds its own reliable delivery on top.',
    },
    {
      kind: 'Backend', q: 'One server says “connection refused”, another “timed out”. What does each tell you?',
      answer: [
        '**Refused** means the machine answered and said no. It is reachable, but nothing is listening on that port. I would check that the app is running and which port it uses.',
        '**Timed out** means no answer came at all. Usually a firewall is dropping the packets quietly, or the address is wrong, or the machine is off.',
      ],
      checking: 'That you read an error as a clue and can narrow a problem down.',
      trap: 'Restarting the app for both. For a timeout, the request never reached your app.',
      next: 'How would you test it? `nc -zv host port` from outside, then again on the server itself.',
    },
    {
      kind: 'Frontend', q: 'You need live updates on a page. What are your options?',
      answer: [
        '**Polling** asks again every few seconds. It is simple and fine when a small delay is acceptable.',
        '**Server-Sent Events** keep one response open so the server can push news. They suit one-way updates such as notifications, and browsers reconnect by themselves.',
        '**WebSockets** go both ways and suit chat or shared editing. They need the most care, because you handle reconnecting and scaling yourself.',
        'I start with the simplest one that meets the need.',
      ],
      checking: 'That you can weigh effort against need.',
      trap: 'Reaching for WebSockets every time. A page that updates once a minute does not need one.',
      next: 'How do you run WebSockets on several servers? Share messages between them with something like Redis publish and subscribe.',
    },
    {
      kind: 'Backend', q: 'Your app works on localhost, but not from another computer. Why?',
      answer: [
        'It is probably listening on `127.0.0.1`, which only accepts visitors from the same machine. Listening on `0.0.0.0` accepts them from every network the machine is on.',
        'If that is right already, I would check the firewall next, and then whether I am using the correct address.',
        'On a real server I often want `127.0.0.1` for the app and let Nginx be the only thing open to the world.',
      ],
      checking: 'That you have met this in practice. Almost everyone who has used Docker has.',
      trap: 'Opening everything to make it work, and leaving it open.',
      next: 'Why does it happen so often in containers? Inside a container, `localhost` is the container itself, not your computer.',
    },
    {
      kind: 'Backend', q: 'Why does your laptop have an address like 192.168.1.5 that a website never sees?',
      answer: [
        'That is a **private address**. It only means something inside your home network, and millions of homes use the same ones.',
        'Your router has a public address. When you visit a site, the router swaps your address for its own, remembers who asked, and passes the reply back to you. This is called **NAT**.',
        'It also explains why a website cannot simply open a connection to your laptop. The router would not know which device to send it to.',
      ],
      checking: 'That you know which addresses can be reached from outside.',
      trap: 'Calling NAT a security feature. It hides devices as a side effect, but the firewall is what protects them.',
      next: 'How would you use this in the cloud? Give databases private addresses only, so the internet cannot reach them at all.',
    },
  ],
}
