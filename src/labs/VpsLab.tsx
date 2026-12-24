import { Machine } from '../ui/art'
import { Bar, Beats, Choose, One, Row } from './kit'
import type { LabProps } from './types'

const sizes = [[1, 1], [2, 4], [8, 16]], needs = [1.6, 3.2]
const far = [15, 120, 200]
export default function VpsLab({ step, done }: LabProps) {
  if (step === 0) return (
    <Beats done={done} start="The same website, on two computers." beats={[['Close the laptop', 'One website is gone.', 'The laptop went to sleep. The server never does.', 'good']]}>
      {(n) => <Row><One pic={<Machine k="user" off={n > 0} lamp="var(--sky)" />} name="On your laptop" note={n ? 'Gone' : 'Online'} bad={n > 0} /><One pic={<Machine k="server" />} name="On a server" note="Online" on /></Row>}
    </Beats>
  )
  if (step === 1) return (
    <Beats done={done} start="One big computer. Each colour is somebody else." beats={[['Rent a slice', 'This slice is yours.', 'It has its own files and its own address. You cannot see the neighbours, and they cannot see you.', 'good']]}>
      {(n) => <div className="board rack" role="img" aria-label={n ? 'A big machine. Four of its 32 parts are yours.' : 'A big machine with 32 parts, shared by three customers.'}>{Array.from({ length: 32 }, (_, i) => <i key={i} className={i < 12 ? 'n1' : i < 20 ? 'n2' : i < 28 ? 'n3' : n ? 'me' : ''} />)}</div>}
    </Beats>
  )
  if (step === 2) return (
    <Choose done={done} start="Your shop needs about 3 GB of memory." options={[
      ['Small: 1 GB', 'Killed: out of memory.', 'The shop does not fit, so Linux stops it to save the machine.', 'bad'],
      ['Medium: 4 GB', 'It fits.', 'And there is a little room left for a busy day.', 'good'],
      ['Large: 16 GB', 'It runs, but you waste money.', 'Most of it sits there doing nothing.'],
    ]}>
      {(pick) => <div className="meters">{['CPU', 'Memory'].map((n, i) => { const v = pick < 0 ? 0 : needs[i] / sizes[pick][i]; return <Bar key={n} name={n} v={v} bad={v > 1} show={pick < 0 ? '?' : v > 1 ? 'Too full' : `${Math.round(v * 100)}%`} /> })}</div>}
    </Choose>
  )
  if (step === 3) return (
    <Choose done={done} start="Your visitors live in India." options={[
      ['New York', 'About 200 ms for every trip.', 'And one page needs several trips.', 'bad'],
      ['Frankfurt', 'About 120 ms for every trip.', 'Better, but people will still feel it.'],
      ['Mumbai', 'About 15 ms for every trip.', 'Close to the people who use it. That is the one.', 'good'],
    ]}>
      {(_, tried) => <div className="meters">{['Mumbai', 'Frankfurt', 'New York'].map((n, i) => { const seen = tried.includes(2 - i); return <Bar key={n} name={n} v={seen ? far[i] / 200 : 0} bad={i === 2} show={seen ? `${far[i]} ms` : '?'} /> })}</div>}
    </Choose>
  )
  return (
    <Choose all done={done} start="It is 3 in the morning, and the server needs a security update." options={[
      ['A VPS', 'You get up.', 'The machine is yours, and so is the work. It is cheap, and you learn a lot.'],
      ['A managed platform', 'They do it.', 'You only look after your own code. You pay a bit more for that.'],
      ['Serverless', 'They do it.', 'Your code only runs when somebody asks for it. You have the least control.'],
    ]}>
      {(pick) => <Row><One pic={<Machine k="user" lamp={pick === 0 ? 'var(--yellow)' : 'var(--sunk)'} />} name="You" note={pick < 0 ? '?' : pick ? 'Asleep' : 'Awake'} bad={pick === 0} on={pick > 0} /><One pic={<Machine k="server" />} name="The provider" note={pick < 0 ? '?' : pick ? 'Awake' : 'Asleep'} /></Row>}
    </Choose>
  )
}
