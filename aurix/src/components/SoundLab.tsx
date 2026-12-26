import { useEffect, useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'
import { audio, presets, profileBands, type Noise, type Preset } from '../lib/audio'
import { useOnScreen } from '../lib/hooks'
import { usePersist } from '../lib/store'
import type { Colorway } from '../data'

export default function SoundLab({ color }: { color: Colorway }) {
  const [wrap, visible] = useOnScreen<HTMLElement>()
  const canvas = useRef<HTMLCanvasElement>(null)
  const [playing, setPlaying] = useState(false)
  const [preset, setPreset] = useState<Preset>('balanced')
  const [noise, setNoise] = useState<Noise>('off')
  const [street, setStreet] = useState(false)
  const [pos, setPos] = useState({ x: 0, y: 0 })
  const [volume, setVolume] = useState(0.6)
  const [profile, setProfile] = usePersist<number[]>('profile', [0, 0, 0, 0, 0])
  const [useProfile, setUseProfile] = useState(true)
  const [score, setScore] = useState(0)
  const [streak, setStreak] = useState(0)
  const [bestScore, setBestScore] = usePersist<number>('beat-best', 0)
  const [beatMsg, setBeatMsg] = useState('Press Play or tap below to start')
  const pulseRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    audio.set({ preset, noise, street: street && playing, pan: pos.x, depth: pos.y, volume, profile: useProfile ? profile : [0, 0, 0, 0, 0] })
  }, [preset, noise, street, playing, pos, volume, profile, useProfile])
  useEffect(() => () => audio.stop(), [])

  useEffect(() => {
    const c = canvas.current!, g = c.getContext('2d')!
    const data = new Uint8Array(128)
    const smooth = new Array(72).fill(0)
    let frame = 0
    const loop = () => {
      frame = requestAnimationFrame(loop)
      if (!visible) return
      if (audio.playing) {
        audio.analyser.getByteFrequencyData(data)
        const { phase } = audio.beatPhase()
        if (pulseRef.current) {
          const p = Math.max(0, 1 - phase * 2.5)
          pulseRef.current.style.transform = `scale(${1 + p * 0.12})`
          pulseRef.current.style.opacity = String(0.35 + p * 0.65)
        }
      } else {
        data.fill(0)
        if (pulseRef.current) {
          pulseRef.current.style.transform = 'scale(1)'
          pulseRef.current.style.opacity = '0.35'
        }
      }
      const size = c.width, mid = size / 2
      g.clearRect(0, 0, size, size)
      for (let i = 0; i < 72; i++) {
        const bin = Math.floor(Math.pow((i < 36 ? i : 71 - i) / 36, 1.5) * 70) + 1
        smooth[i] += (data[bin] / 255 - smooth[i]) * 0.35
        const a = (i / 72) * Math.PI * 2 + Math.PI / 2, r0 = size * 0.24, r1 = r0 + 6 + smooth[i] * size * 0.22
        g.strokeStyle = color.accent
        g.globalAlpha = 0.3 + smooth[i] * 0.7
        g.lineWidth = 6
        g.lineCap = 'round'
        g.beginPath()
        g.moveTo(mid + Math.cos(a) * r0, mid + Math.sin(a) * r0)
        g.lineTo(mid + Math.cos(a) * r1, mid + Math.sin(a) * r1)
        g.stroke()
      }
    }
    loop()
    return () => cancelAnimationFrame(frame)
  }, [visible, color])

  const toggle = async () => {
    if (playing) { audio.stop(); setPlaying(false); setStreet(false) }
    else { await audio.play(); setPlaying(true) }
  }
  const tapBeat = async () => {
    if (!playing) {
      await audio.play()
      setPlaying(true)
      setBeatMsg('Loop started — tap on each kick!')
      return
    }
    const { errorMs } = audio.beatPhase()
    let pts = 0
    let label = 'Off beat'
    if (errorMs <= 90) { pts = 100; label = 'Perfect!' }
    else if (errorMs <= 180) { pts = 50; label = 'Good' }
    if (pts > 0) {
      const nextScore = score + pts + streak * 10
      setScore(nextScore)
      setStreak((s) => s + 1)
      if (nextScore > bestScore) setBestScore(nextScore)
      setBeatMsg(`${label} +${pts + streak * 10}`)
    } else {
      setStreak(0)
      setBeatMsg(`Off beat (${errorMs} ms)`)
    }
  }
  const place = (e: React.PointerEvent<HTMLDivElement>) => {
    const r = e.currentTarget.getBoundingClientRect()
    const clamp = (v: number) => Math.min(1, Math.max(0, v))
    setPos({ x: clamp((e.clientX - r.left) / r.width) * 2 - 1, y: clamp((e.clientY - r.top) / r.height) })
  }

  /* listening profile */
  const [step, setStep] = useState(-1)
  const [heard, setHeard] = useState<number[]>([])
  const tone = useRef<Awaited<ReturnType<typeof audio.tone>>>(null)
  const timeout = useRef(0)
  const run = async (i: number, results: number[]) => {
    clearTimeout(timeout.current)
    tone.current?.stop()
    setHeard(results)
    setStep(i)
    if (i >= profileBands.length) {
      // boost the bands that needed more volume than your best one, capped at 8 dB
      const best = Math.min(...results)
      setProfile(results.map((v) => Math.round(Math.min(8, (v - best) * 14))))
      setUseProfile(true)
      return
    }
    tone.current = await audio.tone(profileBands[i])
    timeout.current = window.setTimeout(() => run(i + 1, [...results, 1]), 7000)
  }
  useEffect(() => () => { clearTimeout(timeout.current); tone.current?.stop() }, [])
  const testing = step >= 0 && step < profileBands.length

  return (
    <section className="lab pad" id="lab" ref={wrap}>
      <div className="head"><h2>Sound lab</h2><p>A live loop made in your browser. Every control changes what you hear. Headphones recommended.</p></div>
      <div className="lab-grid">
        <div className="scope">
          <canvas ref={canvas} width={560} height={560} aria-hidden="true" />
          <button className="play" onClick={toggle} aria-label={playing ? 'Pause demo loop' : 'Play demo loop'}>{playing ? <Pause /> : <Play />}</button>
        </div>
        <div className="controls">
          <fieldset><legend>Tuning</legend><div className="chips">
            {(Object.keys(presets) as Preset[]).map((k) => <button key={k} aria-pressed={preset === k} onClick={() => setPreset(k)}>{presets[k].label}</button>)}
          </div></fieldset>
          <fieldset><legend>Noise control</legend>
            <label className="check"><input type="checkbox" checked={street} disabled={!playing} onChange={(e) => setStreet(e.target.checked)} /> Add street noise {!playing && '(press play first)'}</label>
            <div className="chips">
              {([['off', 'Off'], ['anc', 'Cancel noise'], ['transparency', 'Transparency']] as const).map(([k, l]) => <button key={k} aria-pressed={noise === k} onClick={() => setNoise(k)}>{l}</button>)}
            </div>
            <small>A simulation of the effect. Your own earphones are not cancelling anything.</small>
          </fieldset>
          <fieldset><legend>Place the band around you</legend>
            <div className="pad2d" tabIndex={0} aria-label="Sound position. Use arrow keys."
              onPointerDown={(e) => { e.currentTarget.setPointerCapture(e.pointerId); place(e) }}
              onPointerMove={(e) => e.buttons && place(e)}
              onKeyDown={(e) => {
                const d = ({ ArrowLeft: [-0.2, 0], ArrowRight: [0.2, 0], ArrowUp: [0, -0.1], ArrowDown: [0, 0.1] } as Record<string, number[]>)[e.key]
                if (!d) return
                e.preventDefault()
                setPos((p) => ({ x: Math.max(-1, Math.min(1, p.x + d[0])), y: Math.max(0, Math.min(1, p.y + d[1])) }))
              }}>
              <span>Left</span><span>Right</span><span>Far</span>
              <i style={{ left: `${(pos.x + 1) * 50}%`, top: `${pos.y * 100}%` }} />
            </div>
          </fieldset>
          <label className="slider">Volume<input type="range" min={0} max={1} step={0.01} value={volume} onChange={(e) => setVolume(+e.target.value)} /></label>
        </div>
      </div>
      <div className="profile">
        <div>
          <h3>Make it yours</h3>
          <p>{testing ? `Tone ${step + 1} of ${profileBands.length}: ${profileBands[step]} Hz. Press the button as soon as you hear it.`
            : 'Five tones, each starting silent. Set your device volume low first. This is a preference tool, not a hearing test.'}</p>
        </div>
        {testing
          ? <button className="btn primary" onClick={() => run(step + 1, [...heard, tone.current?.level() ?? 1])}>I hear it</button>
          : <button className="btn primary" onClick={() => run(0, [])}>{profile.some(Boolean) ? 'Retake' : 'Start the five tones'}</button>}
        <div className="bars" aria-label="Your profile boost in decibels">
          {profileBands.map((f, i) => <span key={f}><i style={{ height: 6 + profile[i] * 7 }} />{f >= 1000 ? f / 1000 + 'k' : f}<b>+{profile[i]}</b></span>)}
        </div>
        <label className="check"><input type="checkbox" checked={useProfile} onChange={(e) => setUseProfile(e.target.checked)} /> Apply my profile to the loop</label>
      </div>
      <div className="beat-game">
        <div>
          <h3>Beat game</h3>
          <p className="muted">Tap in time with the 104 BPM demo loop. Streak bonuses multiply your score.</p>
          <p className="beat-status" role="status">{beatMsg}</p>
        </div>
        <div className="beat-actions">
          <div className="beat-pulse-wrap">
            <div className="beat-pulse" ref={pulseRef} aria-hidden="true" />
            <button type="button" className="btn primary" onClick={tapBeat}>Tap beat</button>
          </div>
          <div className="beat-stats">
            <span>Score <b>{score}</b></span>
            <span>Streak <b>{streak}</b></span>
            <span>Best <b>{bestScore}</b></span>
          </div>
          <button type="button" className="btn small" onClick={() => { setScore(0); setStreak(0); setBeatMsg('Score reset — tap in time!') }}>Reset</button>
        </div>
      </div>
    </section>
  )
}
