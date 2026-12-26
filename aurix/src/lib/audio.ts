/* A small synth and effects chain built on the Web Audio API. No audio files. */
export type Preset = 'balanced' | 'bass' | 'vocal' | 'bright'
export type Noise = 'off' | 'anc' | 'transparency'

export const presets: Record<Preset, { label: string; gains: [number, number, number] }> = {
  balanced: { label: 'Balanced', gains: [0, 0, 0] },
  bass: { label: 'Deep bass', gains: [10, -2, 0] },
  vocal: { label: 'Clear voice', gains: [-6, 7, 1] },
  bright: { label: 'Bright', gains: [-3, 0, 9] },
}
export const profileBands = [250, 500, 1000, 4000, 8000]

class Engine {
  ctx: AudioContext | null = null
  analyser!: AnalyserNode
  private music!: GainNode
  private eq!: BiquadFilterNode[]
  private personal!: BiquadFilterNode[]
  private panner!: StereoPannerNode
  private distance!: BiquadFilterNode
  private noiseGain!: GainNode
  private noiseFilter!: BiquadFilterNode
  private master!: GainNode
  private noiseSrc: AudioBufferSourceNode | null = null
  private timer = 0
  private step = 0
  private next = 0
  private beatZero = 0
  private settings = { preset: 'balanced' as Preset, noise: 'off' as Noise, street: false, pan: 0, depth: 0, volume: 0.6, profile: [0, 0, 0, 0, 0] }
  playing = false

  private init() {
    if (this.ctx) return this.ctx
    const ctx = (this.ctx = new AudioContext())
    const filter = (type: BiquadFilterType, frequency: number) => {
      const f = ctx.createBiquadFilter()
      f.type = type
      f.frequency.value = frequency
      return f
    }
    this.music = ctx.createGain()
    this.eq = [filter('lowshelf', 180), filter('peaking', 1400), filter('highshelf', 4500)]
    this.personal = profileBands.map((f) => filter('peaking', f))
    this.distance = filter('lowpass', 18000)
    this.panner = ctx.createStereoPanner()
    this.master = ctx.createGain()
    this.analyser = ctx.createAnalyser()
    this.analyser.fftSize = 256
    const limiter = ctx.createDynamicsCompressor()
    const chain: AudioNode[] = [this.music, ...this.eq, ...this.personal, this.distance, this.panner, this.master]
    chain.reduce((a, b) => (a.connect(b), b))
    this.noiseGain = ctx.createGain()
    this.noiseFilter = filter('lowpass', 900)
    this.noiseFilter.connect(this.noiseGain).connect(this.master)
    this.master.connect(limiter).connect(this.analyser).connect(ctx.destination)
    this.apply()
    return ctx
  }

  set(patch: Partial<typeof this.settings>) {
    Object.assign(this.settings, patch)
    if (this.ctx) this.apply()
  }

  private apply() {
    const s = this.settings
    const t = this.ctx!.currentTime
    const to = (p: AudioParam, v: number) => p.setTargetAtTime(v, t, 0.08)
    presets[s.preset].gains.forEach((g, i) => to(this.eq[i].gain, g))
    s.profile.forEach((g, i) => to(this.personal[i].gain, g))
    to(this.panner.pan, s.pan)
    to(this.distance.frequency, 18000 * Math.pow(0.06, s.depth))
    to(this.master.gain, s.volume)
    to(this.noiseGain.gain, !s.street ? 0 : s.noise === 'anc' ? 0.04 : s.noise === 'transparency' ? 0.8 : 0.5)
    to(this.noiseFilter.frequency, s.noise === 'anc' ? 250 : s.noise === 'transparency' ? 3500 : 900)
    this.startNoise(s.street)
  }

  private startNoise(on: boolean) {
    const ctx = this.ctx!
    if (on && !this.noiseSrc) {
      const buffer = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate)
      const d = buffer.getChannelData(0)
      let last = 0
      for (let i = 0; i < d.length; i++) {
        last = (last + 0.02 * (Math.random() * 2 - 1)) / 1.02
        d[i] = last * 3.2 + (Math.random() - 0.5) * 0.06
      }
      this.noiseSrc = ctx.createBufferSource()
      this.noiseSrc.buffer = buffer
      this.noiseSrc.loop = true
      this.noiseSrc.connect(this.noiseFilter)
      this.noiseSrc.start()
    } else if (!on && this.noiseSrc) {
      this.noiseSrc.stop()
      this.noiseSrc = null
    }
  }

  private note(freq: number, at: number, length: number, type: OscillatorType, peak: number, endFreq?: number) {
    const ctx = this.ctx!
    const o = ctx.createOscillator()
    const g = ctx.createGain()
    o.type = type
    o.frequency.setValueAtTime(freq, at)
    if (endFreq) o.frequency.exponentialRampToValueAtTime(endFreq, at + length)
    g.gain.setValueAtTime(0.0001, at)
    g.gain.exponentialRampToValueAtTime(peak, at + 0.01)
    g.gain.exponentialRampToValueAtTime(0.0001, at + length)
    o.connect(g).connect(this.music)
    o.start(at)
    o.stop(at + length + 0.05)
  }

  private schedule = () => {
    const ctx = this.ctx!
    const eighth = 60 / 104 / 2
    const chords = [[220, 261.6, 329.6], [174.6, 220, 261.6], [261.6, 329.6, 392], [196, 246.9, 293.7]]
    while (this.next < ctx.currentTime + 0.2) {
      const i = this.step % 32
      const chord = chords[Math.floor(i / 8)]
      const t = this.next
      if (i % 2 === 0) this.note(130, t, 0.22, 'sine', 0.7, 45)
      if (i % 2 === 1) this.note(9000, t, 0.04, 'square', 0.025)
      if (i % 8 === 0) chord.forEach((f) => this.note(f, t, eighth * 7.5, 'triangle', 0.07))
      if (i % 8 === 0 || i % 8 === 3 || i % 8 === 6) this.note(chord[0] / 2, t, eighth * 1.6, 'sawtooth', 0.09)
      this.note(chord[[0, 2, 1, 2][i % 4]] * 2, t, eighth * 0.8, 'sine', 0.11)
      this.step++
      this.next += eighth
    }
  }

  async play() {
    const ctx = this.init()
    await ctx.resume()
    if (this.playing) return
    this.playing = true
    this.next = ctx.currentTime + 0.05
    this.beatZero = this.next
    this.step = 0
    this.schedule()
    this.timer = window.setInterval(this.schedule, 50)
  }

  stop() {
    this.playing = false
    clearInterval(this.timer)
    this.set({ street: false })
    this.ctx?.suspend()
  }

  /** Returns current beat phase (0..1) and ms distance to nearest beat at 104 BPM. */
  beatPhase() {
    if (!this.playing || !this.ctx) return { phase: 0, errorMs: 0 }
    const beat = 60 / 104
    const elapsed = Math.max(0, this.ctx.currentTime - this.beatZero)
    const phase = (elapsed % beat) / beat
    const dist = Math.min(phase, 1 - phase) * beat * 1000
    return { phase, errorMs: Math.round(dist) }
  }

  /** A tone that slowly gets louder, for the listening profile. */
  async tone(freq: number) {
    const ctx = this.init()
    await ctx.resume()
    const o = ctx.createOscillator()
    const g = ctx.createGain()
    o.frequency.value = freq
    const start = ctx.currentTime
    const seconds = 7
    g.gain.setValueAtTime(0.0002, start)
    g.gain.exponentialRampToValueAtTime(0.15, start + seconds)
    o.connect(g).connect(ctx.destination)
    o.start()
    o.stop(start + seconds)
    return {
      level: () => Math.min(1, (ctx.currentTime - start) / seconds),
      stop: () => { try { o.stop() } catch { /* already stopped */ } },
    }
  }
}

export const audio = new Engine()
