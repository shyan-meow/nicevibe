import { useEffect, useRef, useState } from 'react'

const questions = [
  'What should I call you?....',
  'There’s a noise behind the wall. What does it sound like?',
  'What would you slide under the door to make it stop?',
  'Is your Gmail fixed now?',
  'In this story, your inbox has one blank draft. What should its subject be?',
  'Who is this?',
  'The hallway light has gone out. What do you call into the dark?',
  'Something is practicing your voice. What would it get wrong?',
  'There’s a chair facing the wall. What would make you turn it around?',
  'If the thing behind you is paying rent, what do you charge it?',
  'There are two footsteps for every one of yours. Where do you stop?',
  'What should I write on the door so you know not to open it?',
  'I want to show you something.',
]
const stills: Record<number, number> = { 2: 5, 5: 1, 6: 6, 7: 7, 8: 11, 9: 2, 10: 4, 11: 9 }
const burstLines = ['getting informations', 'hacking account', 'listener: maazanwer_', 'SIGNAL DUPLICATED', 'LISTENER COUNT: 02', 'DO NOT ANSWER', 'H13 / STILL HERE']
const asset = (n: number) => `${import.meta.env.BASE_URL}h13/${n}.png`
const yes = /^(yes|yeah|yep|sure|ok(?:ay)?|go ahead|show me|i agree)\b/i
const no = /\b(no|nope|never|not|don’t|don't)\b/i

function react(turn: number, text: string, name: string) {
  const word = `“${text.slice(0, 72)}${text.length > 72 ? '…' : ''}”`
  if (turn !== 0 && /\b(password|passcode|login code)\b|[\w.+-]+@[\w.-]+\.\w+/.test(text.toLowerCase())) return 'Keep that private. I don’t need it. This is only a story.'
  if (turn !== 0 && /^(i don[’']t know|idk|no idea)\b/i.test(text)) return 'That’s fine. The last person guessed. I wish they hadn’t.'
  if (turn !== 0 && /\b(are you real|can you see me)\b/i.test(text)) return 'No. I’m part of the story. The face on the screen is just a picture.'
  switch (turn) {
    case 0: return `${name}. Good. I was tired of calling you the other one.`
    case 1: return /knock|tap/i.test(text) ? 'Did it knock twice? I only knocked once.' : /breath|whisper/i.test(text) ? 'Hold your breath. See if it remembers to hold its own.' : `${word}. I can do that noise too. The wall helps.`
    case 2: return /food|cheese|pizza/i.test(text) ? 'Push it a little farther. The first hand isn’t mine.' : `${word} came through. There’s a receipt coming back. Don’t touch the wet corner.`
    case 3: return no.test(text) ? 'Good. Leave it broken. The fictional inbox keeps drafting its own replies.' : yes.test(text) ? 'Then the blank draft shouldn’t be moving anymore. Tell it that.' : 'Not your real account. The inbox in this story. The one that keeps saving a blank draft.'
    case 4: return `Subject: ${word}. Fine. I’ll leave the body empty. It doesn’t like being called that.`
    case 5: return /me|myself/i.test(text) && !/some/i.test(text) ? `Close, ${name}. It’s me. I’ve been practicing your posture.` : `Yes. It’s me, ${name}. I was trying to crouch below the edge of the picture.`
    case 6: return /help|hello|anyone/i.test(text) ? 'Someone said it back. Same voice. A little closer.' : 'The hall went quiet. Then something tried to say it in your voice.'
    case 7: return /name|accent|laugh/i.test(text) ? `That’s the part I keep getting wrong, ${name}. Can you hear me trying?` : `I’ll work on that. I want the next person to think it’s you, ${name}.`
    case 8: return /nothing|never|wouldn.t/i.test(text) ? 'Good. The chair turned on its own last time.' : 'Try it. Just don’t sit down. The seat is still warm.'
    case 9: return /free|nothing|^0$/.test(text.toLowerCase()) ? 'Free rent? Great. I’ll move the rest of my things in tonight.' : /\d/.test(text) ? 'That much? Do I get my own key, or do I still have to use the vent?' : 'Deal. Can I pay in teeth? I have a jar.'
    case 10: return /run|leave|outside/i.test(text) ? 'Run if you want. Listen for the steps that don’t get tired.' : 'Stop there. If you hear one more step, let it pass you.'
    default: return `I wrote ${word} on the inside. You’ll have to open it to check. Sorry. That was stupid of me.`
  }
}

function Still({ number, overlay = false }: { number: number; overlay?: boolean }) {
  const [failed, setFailed] = useState(false)
  return failed ? <div className="grid min-h-32 place-items-center p-4 font-mono text-sm">IMAGE LOST</div> : <img src={asset(number)} draggable={false} onContextMenu={event => event.preventDefault()} onError={() => setFailed(true)} alt={overlay ? '' : number === 10 ? 'A person sitting in a kitchen' : 'Recovered black-and-white horror still'} className={overlay ? 'size-full object-cover object-center' : 'h-[min(44svh,28rem)] w-full object-contain'}/>
}

export default function App() {
  const [turn, setTurn] = useState(0)
  const [name, setName] = useState('')
  const [input, setInput] = useState('')
  const [reply, setReply] = useState('')
  const [shown, setShown] = useState(false)
  const [scare, setScare] = useState(false)
  const [effects] = useState(() => !window.matchMedia('(prefers-reduced-motion: reduce)').matches)
  const [signal, setSignal] = useState(false)
  const [burst, setBurst] = useState(0)
  const focus = useRef<HTMLHeadingElement>(null)
  const done = turn === questions.length
  const offer = turn === questions.length - 1
  const canContinue = Boolean(reply && !(offer && !shown && reply.startsWith('I won’t')))
  useEffect(() => { const preload = new Image(); preload.src = asset(3) }, [])
  useEffect(() => { focus.current?.focus() }, [turn, reply])
  useEffect(() => {
    if (!effects || turn !== 6) return
    const delay = 750 + Math.random() * 850
    const timers = [0, 650, 1300, 4000].map((offset, index) =>
      window.setTimeout(() => setBurst((index + 1) % 4), delay + offset))
    return () => timers.forEach(window.clearTimeout)
  }, [turn, effects])
  useEffect(() => {
    if (!effects || (turn !== 3 && turn !== 7)) return
    let hide = 0
    const show = window.setTimeout(() => { setSignal(true); hide = window.setTimeout(() => setSignal(false), 620) }, 700 + Math.random() * 2200)
    return () => { window.clearTimeout(show); window.clearTimeout(hide) }
  }, [turn, effects])
  useEffect(() => {
    if (!effects || turn !== 8) return
    let hide = 0
    const show = window.setTimeout(() => { setScare(true); hide = window.setTimeout(() => setScare(false), 1000) }, 1850)
    return () => { window.clearTimeout(show); window.clearTimeout(hide) }
  }, [turn, effects])
  const control = 'mt-5 min-h-11 self-center text-center text-lg text-[#ccc] hover:underline focus-visible:outline-2 focus-visible:outline-offset-4'
  function advance(next: number) {
    if (burst) return
    setReply(''); setInput(''); setSignal(false); setScare(false); setBurst(0); setShown(false); setTurn(next)
    if (next === 0 || next === questions.length) setName('')
  }
  function submit() {
    const text = input.trim()
    if (!text) return
    setInput('')
    if (offer) {
      if (yes.test(text) && !no.test(text)) { setShown(true); setReply('There. The frame never changes. The silence afterwards does.') }
      else if (no.test(text)) setReply('All right. I’ll leave it face down.')
      else setReply('I won’t show it unless you say yes.')
      return
    }
    if (turn === 0) setName(text)
    setReply(react(turn, text, name))
  }
  const frame = shown ? 10 : stills[turn] ?? (turn === 0 ? 3 : undefined)
  return <div className="min-h-dvh select-none bg-black text-[#e8e8e3]" onCopy={event => {
    if (!(event.target instanceof HTMLInputElement)) event.preventDefault()
  }} onKeyDown={event => {
    if (event.key !== 'Enter' || event.repeat || event.nativeEvent.isComposing || event.target instanceof HTMLInputElement || event.target instanceof HTMLButtonElement) return
    event.preventDefault()
    if (done || canContinue) advance(done ? 0 : turn + 1)
    else document.getElementById('transmission')?.focus()
  }}>
    <main className="mx-auto grid min-h-dvh max-w-5xl place-items-center px-5 py-8 text-center font-haunt blur-[0.35px] sm:px-8">
      <section className="flex w-full min-w-0 flex-col items-center gap-5">
        {frame && <figure className="w-full max-w-3xl bg-black grayscale contrast-125"><Still key={frame} number={frame}/></figure>}
        <div className="flex w-full min-w-0 flex-col items-center pb-[18px]">
          <h1 ref={focus} tabIndex={-1} className="max-w-[28ch] break-words text-[clamp(2rem,4.8vw,4rem)] leading-[1.07] text-balance outline-none [text-shadow:0_0_7px_#ffffff30]">{reply || (done ? 'You disconnected. Something didn’t.' : questions[turn])}</h1>
          {done ? <button className={control} onClick={() => advance(0)}>Reconnect</button> : canContinue ? <button className={control} onClick={() => advance(turn + 1)}>{offer ? 'Disconnect' : 'Keep listening'} <span aria-hidden="true">↵</span></button> :
            <form className="mt-4 w-full max-w-md" onSubmit={event => { event.preventDefault(); submit() }}>
              <input className="min-h-12 w-full select-text bg-transparent px-[6px] text-center text-lg text-white outline-none placeholder:text-[#aaa] focus:underline focus:decoration-[#999] focus:underline-offset-4 focus-visible:outline-none" aria-label={turn === 0 ? 'Fictional username; press Enter to send' : 'Your reply; press Enter to send'} autoComplete="off" id="transmission" placeholder={offer ? 'yes or no…' : 'type here…'} enterKeyHint="send" value={input} maxLength={turn === 0 ? 24 : 160} onChange={event => setInput(event.target.value)} required/>
            </form>}
          {signal && <p role="status" className="mt-4 font-mono text-sm text-white">i live in H13</p>}
        </div>
      </section>
    </main>
    {burst > 0 && <div className="pointer-events-none fixed inset-0 z-40 overflow-hidden bg-black/95 p-5 font-mono text-sm text-[#ccc] sm:p-10">
      <p className="text-xl font-bold text-[#ff9797]">account has been hijacked</p>
      <p className="mb-4">[ FICTIONAL SIGNAL / H13 ]</p>
      <div aria-hidden="true" className={`grid gap-x-6 ${burst === 1 ? 'grid-cols-1' : burst === 2 ? 'sm:grid-cols-2' : 'sm:grid-cols-2 lg:grid-cols-3'}`}>
        {Array.from({ length: burst * 18 }, (_, i) => <div key={i} className="break-all">{`0x${(i * 131 + 493).toString(16).padStart(4, '0')} :: ${burstLines[i % burstLines.length]}`}</div>)}
      </div>
    </div>}
    {scare && <div aria-hidden="true" className="pointer-events-none fixed inset-0 z-50 bg-black"><Still number={3} overlay/></div>}
  </div>
}
