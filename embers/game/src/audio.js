/* 烬塔 · 长夜余火
 * 六景回旋曲与七段书信组曲。谱面以八分音符为一拍，冒号后为时值，点为休止。
 * 第一个音是低音，后面三音为开放排列。转场保留每个场景自己的小节位置。
 * 全部声源（含混响脉冲、雨滴、火星和足音）均在本地生成。
 */
(() => {
  'use strict';
  const notes = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  function midi(s) {
    return notes[s[0]] + (s[1] === '#' ? 1 : s[1] === 'b' ? -1 : 0)
      + 12 * (1 + Number(s[s.length - 1]));
  }
  const hz = n => 440 * 2 ** ((n - 69) / 12);
  const chords = {
    d: 'D2 A3 D4 F4', d9: 'D2 F3 A3 E4', da: 'A2 F3 A3 D4',
    d7: 'D2 F3 C4 A4', D: 'D2 F#3 A3 D4', D9: 'D2 A3 E4 F#4',
    B: 'Bb2 F3 Bb3 D4', B7: 'Bb2 F3 A3 D4', B9: 'Bb2 D3 F3 C4',
    F: 'F2 C3 A3 C4', Fa: 'A2 F3 C4 F4', F7: 'F2 A3 C4 E4',
    F9: 'F2 C3 G3 A3', Fh: 'F2 A3 B3 E4',
    C: 'C3 G3 C4 E4', C9: 'C2 E3 G3 D4', Ce: 'E2 G3 C4 E4',
    Cs: 'C3 G3 C4 F4', c: 'C2 G3 C4 Eb4',
    g: 'G2 D3 Bb3 D4', g9: 'G2 Bb3 D4 A4', g7: 'G2 F3 Bb3 D4',
    G: 'G2 D3 B3 G4', G9: 'G2 B3 D4 A4', Gd: 'D2 G3 B3 D4',
    a: 'A2 E3 A3 C4', a7: 'A2 G3 C4 E4', As: 'A2 E3 A3 D4',
    A: 'A2 E3 A3 C#4', A7: 'A2 G3 C#4 E4', Ab: 'A2 G3 Bb3 C#4',
    E: 'Eb2 Bb3 D4 G4', Ed: 'D2 G3 Bb3 Eb4', Eb: 'Eb2 G3 Bb3 Eb4',
    e: 'E2 G3 B3 E4', b: 'B2 F#3 B3 D4', b7: 'B2 A3 D4 F#4',
    h: 'E2 G3 Bb3 D4', s: 'D2 G3 A3 D4'
  };
  for (const key in chords) chords[key] = chords[key].split(' ').map(midi);
  function score(tempo, meter, lines) {
    const bars = lines.trim().split('|').map(item => {
      const [name, ...line] = item.trim().split(/\s+/);
      const melody = [];
      let t = 0;
      for (const note of line) {
        const [n, length] = note.split(':');
        const len = Number(length || 1);
        if (n !== '.') melody[t] = [midi(n), len];
        t += len;
      }
      return { chord: chords[name], melody };
    });
    return { beat: 30 / tempo, meter, bars };
  }
  // 「窗上的暗号」 A–D–E. 先是两枚短音，第三枚保持四拍。
  // 风、木窗、塔钟和人声接力传递这句问候。各结尾都从自己的第一小节开始。
  const narrative = {
    title: score(72, 6, `
      d9 A4 D5 E5:4 | B7 F5 E5 D5:4 | F9 C5 A4 G4:3 A4 | Cs G4:2 F4 E4:2 |
      g9 D4 G4 A4:4 | da C5:2 A4 F4:2 E4 | h D4:3 E4 F4 G4 | As E4:4 |
      d9 A4 D5 E5:4 | B7 F5 E5 D5:2 A4 C5 | F7 G5 F5 E5:3 C5 | C D5:2 C5 G4:3 |
      g7 Bb4:2 A4 G4:2 F4 | d9 E4 F4 A4:2 D5:2 | B7 C5:2 A4 F4:2 G4 | As A4:4 |
      F9 . A3 C4 G4:3 | Ce E4:3 D4 C4 E4 | d9 F4 A4 E4:3 F4 | a7 C4:4 |
      B7 . D4 F4 A4:3 | Fh B4 A4 G4:2 E4:2 | g9 F4:2 D4 G3:2 A3 | A C#4:4 |
      d9 A4 D5 E5:4 | G9 G5 F5 E5:4 | F7 E5 C5 A4:3 G4 | g7 F4:4 A4 Bb4 |
      B7 D5:2 C5 A4:3 | da F4 A4 D5:3 C5 | As A4 E5 D5:2 A4 E4 | A C#4:3
    `),
    prologue: score(56, 6, `
      s .:3 A3 D4 E4 | d9 F4:3 E4 D4 A3 | B7 .:2 C4 D4:2 F4 | Fa C4:3 |
      F9 . A3 C4 G4:3 | B7 A4:2 F4 D4:3 | g7 .:2 Bb3 D4 F4:2 | As E4:3 |
      d9 A3 D4 E4:4 | B7 F4:2 D4 A3:3 | F7 .:2 A3 C4 E4:2 | C G4:3 |
      g9 . D4 F4 G4:2 A4 | da F4:2 E4 D4:2 A3 | h C4:3 Bb3:2 G3 | A A3:4 |
      F7 A4 C5 E5:3 C5 | C9 D5:2 G4 E4:2 G4 | B7 A4:2 F4 C4:3 | g9 D4:3 |
      d9 . A3 D4 E4:3 | B9 F4:2 E4 D4:3 | As . E4 D4 A3:3 | s D4:4
    `),
    verdict: score(60, 8, `
      s A3 D4 .:4 E4:2 | Ed Eb4:4 D4:2 | d9 .:2 A3 D4 E4:4 | As A3:4 |
      B7 F4 E4 D4:4 A3:2 | g9 Bb3:4 D4:3 | h G4 F4 E4:4 D4:2 | Ab C#4:4 |
      d7 .:3 A3 D4 F4:3 | Ed G4:2 F4 Eb4 D4:4 | d9 A4 D5 E5:4 D5:2 | g7 Bb4:4 |
      B9 .:2 F4 Bb4 C5:3 A4 | da A4:2 F4 E4 D4:3 | As .:2 A3 D4 E4:4 | A C#4:5
    `),
    // 一个人守着最后一格分针。大提琴的后半句留给高处的风铃。
    ending0: score(53, 6, `
      d9 A3 D4 E4:4 | da F4 E4 D4:4 | B7 D4:2 C4 A3:2 F3 | F G3 A3 C4:4 |
      g7 G3 Bb3 D4:4 | B7 F4:3 D4 F4 A4 | As A4:2 E4 D4:3 | A C#4:4 |
      d A3 D4 F4:4 | C9 G4:3 F4 E4 D4 | B7 C4 D4 A4:4 | F9 G4:2 C4 A3:3 |
      g9 Bb3 D4 G4:4 | da A4:3 E4 D4 C4 | h F4:2 D4 Bb3:3 | As A3:4 |
      Gd .:3 G4 B4 D5 | D9 A4:3 F#4 E4 D4 | g9 . G3 D4 A4:3 | B7 F4:2 E4 D4:3 |
      d9 A3 D4 E4:4 | g9 D4:2 A3 G3:3 | As A3:3 E4:2 D4 | s D4:4
    `),
    // 跑下三十层。拨弦分成三步一组，短笛从高处一路跑回人群。
    ending1: score(94, 6, `
      F9 C5 G5 A5:4 | C G5:2 E5 D5 C5 G4 | d9 A4 D5 E5:2 F5 E5 | B7 D5:3 C5 A4 F4 |
      F7 A4 C5 E5:3 C5 | C9 D5:2 C5 G4:2 E4 | g7 F4 G4 Bb4:2 D5 C5 | Cs G4:4 |
      F9 A4 C5 G5:3 F5 | C E5:2 D5 C5:2 G4 | g9 D5 C5 Bb4:2 G4 F4 | d A4:3 A3 D4 F4 |
      B7 D4 F4 A4:2 C5 D5 | G9 B4:3 A4 G4 B4 | Cs E5 F5 G5:2 F5 D5 | C E5:4 |
      d9 A3 D4 E4:4 | B7 F4 E4 D4:3 A3 | F9 C4 A3 G3:2 A3 C4 | C G4:3 |
      B7 F4 A4 D5:2 C5 A4 | g7 Bb4:2 F4 G4 A4 D5 | C9 E5 D5 C5 G4:2 E4 | F9 F4:4
    `),
    // 一扇扇窗亮起来。独唱逐渐分成两声部，竖琴在左右声道接续。
    ending2: score(69, 8, `
      D9 A4 D5 E5:5 D5 | G9 B4:3 A4 G4:3 D4 | b7 F#4 B4 D5:4 E5:2 | As C#5:4 A4:3 |
      G B4:2 D5 G5:3 F#5 E5 | D9 F#5:3 E5 D5:2 A4:2 | e B4 G4 E4:3 F#4 G4 B4 | A A4:5 |
      D F#4 A4 D5:4 E5:2 | Gd G5:3 F#5 E5:2 D5 B4 | e E5 D5 B4:4 G4 B4 | b7 F#4:4 D4:2 |
      G9 . G4 B4 D5:2 E5 F#5 G5 | D9 A5:3 E5 F#5:2 D5:2 | As E5:2 D5 B4 A4:2 B4 D5 | A C#5:5 |
      b7 A4 D5 E5:4 F#5:2 | G9 G5 F#5 E5:3 D5 B4 A4 | D9 F#4 A4 D5:3 F#4 E4 D4 | A E4:4 |
      Gd G4:2 B4 D5:3 E5:2 | As A4:2 D5 E5:2 C#5 A4 E4 | D9 A4 D5 F#5:5 E5 | D D5:6
    `),
    // 第三十一响。旧日的回声先后进入，敲窗的手和收信的人交换了位置。
    ending3: score(76, 6, `
      d9 .:3 A3 D4 E4 | B7 A4 D5 E5:4 | F9 F5:2 C5 G4:3 | C E4:3 G4 C5 D5 |
      g7 Bb4 D5 F5:3 D5 | da A4 F4 E4:3 D4 | As A3 D4 E4:3 D4 | A C#4:4 |
      D9 A4 D5 E5:4 | G9 F#5 E5 D5:3 B4 | D9 A4:2 F#4 E4:2 D4 | A C#4:3 E4 A4 C#5 |
      b7 D5:2 B4 F#4:2 A4 | G9 B4 D5 E5:2 G5 F#5 | As E5:3 D5 A4 D5 | A C#5:4 |
      Gd G4 D5 B4:4 | D9 F#4 A4 E5:4 | e B4 G4 F#4:2 E4 G4 | A A4:3 |
      b7 B3 F#4 A4:4 | G9 B4 A4 G4:2 D4 B3 | As D4 E4 A4:3 E4 | A C#4:4 |
      D9 A4 D5 F#5:4 | G G5 F#5 E5:3 D5 | b7 B4 D5 A5:3 F#5 | A E5:2 C#5 A4:3 |
      G9 G4 B4 D5:3 E5 | As A4 D5 E5:2 C#5 A4 | D9 A4 D5 F#5:4 | D D5:4
    `)
  };

  const tracks = {
    ...narrative,
    // 井下，水滴先敲出钟的后半句。
    forest: score(54, 6, `
      d9 . A4 D5:2 E5 F5 | B7 E5:2 D5 A4:3 | Fa .:2 C5 G4:2 A4 | C9 G4:3 .:2 E4 |
      g7 F4:2 G4 A4:2 D4 | da C4:2 D4 A3:3 | B7 . D4 F4 C5:2 A4 | As E4:3 |
      d . A4 D5:2 E5 F5 | B9 A5:2 G5 F5:3 | F7 E5:2 C5 A4:2 C5 | Ce G4:3 |
      g9 . G4 Bb4 D5:2 C5 | d9 A4:2 F4 E4:2 F4 | As E4:2 D4 A3:2 C#4 | d D4:4 |
      F7 . . A4 C5:2 G4 | C E4:2 G4 D5:3 | g7 .:3 F4:2 D4 | da A3:3 |
      B7 .:3 D4 F4 A4 | C9 C5:2 E5 D5:2 C5 | d9 A4:3 | d9 .:4 F4 A4 |
      g9 D5:3 A4:2 G4 | B7 F4:2 D4 C4:2 D4 | Fa . A3 D4:2 E4 F4 | C E4:3 G4:3 |
      B9 F4:2 D4 C4:3 | g7 .:2 Bb3 D4:3 | As A3:3 .:2 E4 | A C#4:3
    `),
    // 赤铜熔城。低音拨奏之间是风箱、砧和锤。
    forge: score(82, 8, `
      d D4:3 . . A3 D4 Eb4 | Ed G4:2 F4 Eb4 D4:4 | d D4:3 . . F4 E4 D4 | c C4:3 G3:2 |
      g Bb3:2 D4 G4:3 F4 Eb4 | Eb Bb3:2 G3:2 Eb3:3 | As .:2 A3:2 D4:2 E4:2 | A7 C#4:5 |
      d9 A3:2 D4:2 E4:2 F4:2 | B7 A4:3 G4 F4:3 | g7 G4:3 F4 D4:2 Bb3:2 | A A3:5 |
      B D4:3 F4 Bb4:2 A4 G4 | g9 A4:3 F4 D4:3 | Ed Eb4:2 Bb3 D4:2 G3:2 A3 | d D4:5 |
      Eb .:4 G3:2 Bb3:2 | B F3:5 | c .:2 G3:2 C4:2 D4 Eb4 | d A3:4 |
      g .:2 D4 F4 G4:2 F4 Eb4 | Ed Bb3:2 G3:2 Eb3:2 G3:2 | As A3:4 D4:2 E4:2 | Ab C#4:4
    `),
    // 王庭。长笛与钟琴隔一小节应答，偶尔升起利底亚的四级。
    sky: score(65, 6, `
      F7 A4:2 C5 E5:2 G5 | C D5:3 C5:2 G4 | d9 . A4 D5:2 E5 F5 | a7 E5:3 |
      B7 F5:2 D5 C5:2 A4 | F C5:3 A4:2 G4 | g7 Bb4:2 D5 G5 F5 D5 | C E5:4 |
      Fh E5:2 B4 A4:2 G4 | G D5:2 G5 A5:3 | a7 G5:2 E5 C5:3 | Ce B4:2 G4 E4:2 G4 |
      F7 A4:2 C5 E5:2 D5 | G9 B4:2 D5 A5:2 G5 | Cs F5:3 D5:2 E5 | C C5:4 |
      a .:3 A3 C4 E4 | G B3:2 D4 G4:3 | d9 .:3 A3 D4 F4 | C9 G4:3 |
      B9 . F4 Bb4 A4:2 F4 | Fa C5:2 A4 C4:2 D4 | g9 A4:2 F4 G4:2 D4 | Cs F4:3 E4:2 C4 |
      F7 . A4 C5 E5:2 G5 | C D5:2 G4 C5:3 | d9 . A4 D5:2 E5 F5 | a G5:3 |
      B7 A5:2 D5 C5:2 A4 | Fa F5:3 C5:2 A4 | g7 G4:2 Bb4 D5:2 F5 | C E5:4
    `),
    // 营火旁，同一主题改由古琴般的短弦和中提琴演奏。
    camp: score(67, 6, `
      F9 .:2 A3 C4:2 D4 | C E4:2 G4 C4:3 | d9 . A3 D4:2 E4 F4 | B7 E4:2 D4 F3:3 |
      g7 Bb3:3 D4:2 F4 | Fa A4:2 F4 C4:2 A3 | Cs G3:2 C4 F4:2 E4 | F9 C4:3 |
      B7 .:2 F4 A4:2 C5 | Fa A4:2 G4 F4:3 | g7 D4:2 G4 Bb4:2 A4 | d F4:3 |
      B7 . . D4 F4:2 A4 | C G4:2 C5 G4:2 E4 | F A4:3 F4:2 C4 | F7 A3:3 |
      d9 .:3 A3 D4 F4 | a E4:2 C4 A3:3 | B .:3 D4 F4 A4 | F C4:3 |
      g9 . A3 Bb3 D4:2 F4 | Fa C4:2 D4 F4:2 A4 | B7 A4:2 G4 F4:2 D4 | C G4:2 E4 C4:2 G3
    `),
    // 守关。前三音切分后移，战鼓从 3+3+2 推向齐奏。
    boss: score(113, 8, `
      d D4:3 . A3 D4 E4 F4 | d7 A4:3 G4 F4:2 D4:2 | Ed G4:3 F4 Eb4:2 Bb3:2 | d D4:5 |
      B D4:3 A3 D4:2 F4:2 | g G4:2 D4 G4 Bb4:2 A4 G4 | As A4:3 E4 D4:2 E4:2 | A C#4:5 |
      d9 . A3 D4:2 E4:2 F4:2 | B7 A4:3 G4 F4:3 E4 | C G4:3 C5 G4:2 E4:2 | a7 C4:3 D4 E4:3 |
      g Bb4:3 A4 G4:2 D4:2 | Ed Eb4:3 G4 Bb4:2 A4 G4 | As A4:3 E4 D4:2 E4:2 | Ab C#4:3 |
      d .:2 F3 A3 D4:2 F4:2 | E G4:2 F4 Eb4 D4:3 Bb3 | d7 A3:3 D4 F4:2 A4:2 | c G4:3 Eb4 C4:4 |
      B . F4 Bb4:2 D5:2 C5:2 | g Bb4:3 A4 G4:2 D4:2 | h E4:2 G4 Bb4:2 A4 G4 E4 | A C#4:5 |
      d D4:3 A4 D5:2 E5 F5 | B7 E5:2 D5 A4 D5:3 | g G4:3 D5 Bb4:2 A4 G4 | C E4:3 G4 C5:3 |
      B D5:3 A4 F4:2 D4:2 | Eb Eb4:3 G4 Bb4:2 G4:2 | A7 A4:2 E4 C#4 E4:2 A3:2 | A A3:3 . . E4 C#4 A3
    `),
    // 晨光。未解的悬音最终升为大调。
    end: score(60, 8, `
      d9 . A4 D5:3 E5 F5:2 | B7 E5:2 D5:2 A4:3 | F9 C5:3 A4 G4:2 F4:2 | C E4:4 G4:3 |
      g9 A4:3 G4 Bb4:2 D5:2 | da C5:3 A4 D5:3 | As E5:3 D5 A4:2 E5:2 | A C#5:5 |
      D9 . A4 D5:3 E5 F#5:2 | G9 E5:2 D5:2 B4:3 | b7 A4:3 B4 D5:2 E5:2 | A F#5:2 E5 C#5 A4:3 |
      G B4:3 D5 G5:2 F#5 E5 | D9 F#5:2 D5:2 A4:3 | e B4:3 G4 E4:2 B4:2 | A A4:4 |
      G .:2 G4 B4 D5:3 | b A4:3 F#4 B4:2 D5:2 | G9 E5:2 D5 A4 B4:2 G4:2 | D F#4:4 A4:3 |
      Gd .:2 D4 G4 B4:2 A4 G4 | As A4:3 D5 E5:2 C#5:2 | D9 D5:5 | D A4:3
    `)
  };

  let ctx, master, music, fx, haze, impulse, waves, scoreGate, fatalCue;
  let current = 'forest', musicLevel = .55, fxLevel = .75, layer;
  let timer, pauseTimer, background = false, foot = 0, footPage = 0, cue, tail, returnCue;
  const cursor = Object.create(null), played = Object.create(null);
  const rnd = (a, b) => a + Math.random() * (b - a);
  const limit = x => Math.min(1, Math.max(0, x));
  function gain(out, value = 1) {
    const g = ctx.createGain();
    g.gain.value = value;
    if (out) g.connect(out);
    return g;
  }
  function fade(node, value, secs = .025) {
    node.gain.setTargetAtTime(value, ctx.currentTime, secs);
  }
  function masterLevel(){
    const quiet=background||(!musicLevel&&!fxLevel);
    fade(master,quiet?0:.86,quiet ? .008 : .042);
  }
  function retire(bus,seconds){
    fade(bus,0,seconds);
    setTimeout(()=>bus.disconnect(),Math.ceil(seconds*10000)+50);
  }
  function dramaticBus(time){
    if(cue)retire(cue.bus,.037);
    const bus=gain(fx);
    cue={time,bus};
    return bus;
  }
  function space() {
    const rate = ctx.sampleRate;
    haze = ctx.createBuffer(1, rate * 2, rate);
    const noise = haze.getChannelData(0);
    for (let i = 0; i < noise.length; i++) noise[i] = rnd(-1, 1);
    impulse = ctx.createBuffer(2, Math.ceil(rate * 2.38), rate);
    for (let ear = 0; ear < 2; ear++) {
      const ch = impulse.getChannelData(ear);
      let v = 0, norm = 0;
      for (let i = Math.floor(rate * .023); i < ch.length; i++) {
        const u = i / rate;
        v += (rnd(-1, 1) - v) * (.47 / (1 + 2.4 * u));
        ch[i] = v * Math.exp(-2.67 * u) * Math.min(1, (u - .023) * 28);
        norm += ch[i] * ch[i];
      }
      const amp = .56 / Math.sqrt(norm);
      for (let i = 0; i < ch.length; i++) ch[i] *= amp;
      for (const [dt, a] of [[.027,.19],[.043,-.12],[.073,.16],[.122,.09]]) {
        ch[Math.floor(rate * (dt + rnd(0, .007)))] += a;
      }
    }
  }
  function init() {
    const Engine = globalThis.AudioContext || globalThis.webkitAudioContext;
    if (!Engine) return;
    ctx = new Engine();
    master = gain(ctx.destination, 0);
    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -14;
    comp.knee.value = 9;
    comp.ratio.value = 4;
    comp.attack.value = .004;
    comp.release.value = .25;
    comp.connect(master);
    const clean = ctx.createBiquadFilter();
    clean.type = 'highpass';
    clean.frequency.value = 34;
    clean.Q.value = .58;
    clean.connect(comp);
    // 终击只动这一层，保留音乐滑块的值和每首曲子的转场包络。
    scoreGate = gain(clean);
    music = gain(scoreGate, musicLevel);
    fx = gain(clean, fxLevel);
    space();
    const hall = ctx.createConvolver();
    hall.normalize = false;
    hall.buffer = impulse;
    hall.connect(clean);
    scoreGate.connect(gain(hall, .53));
    fx.connect(gain(hall, .25));
    waves = {};
    const timbres = {
      felt: [1,.46,.14,.12,.05,.035,.024,.01],
      wood: [1,.39,.31,.08,.12,.09,.016,.03,.015],
      pipe: [1,.13,.22,.025,.052,.008,.012],
      bow: [1,.54,.27,.22,.1,.06,.045,.04,.022,.013,.016,.008,.005],
      air: [1,.08,.054,.12,.082,.015,.021,.012],
      horn: [1,.71,.5,.21,.089,.041,.025],
      piano: [1,.34,.186,.054,.074,.036,.011,.009,.006],
      choir: [1,.34,.185,.23,.143,.047,.014,.027,.014,.006],
      cello: [1,.51,.36,.14,.18,.103,.07,.035,.026,.032,.012],
      ember: [1,.09,.36,.03,.094,.007,.024,.004,.012]
    };
    for (const [name, harmonics] of Object.entries(timbres)) {
      waves[name] = ctx.createPeriodicWave(
        new Float32Array(harmonics.length + 1), new Float32Array([0, ...harmonics])
      );
    }
    masterLevel();
    change();
    timer = setInterval(pump, 68);
    if (typeof document !== 'undefined') {
      document.addEventListener('visibilitychange', () => visibility(document.hidden));
      globalThis.addEventListener('pagehide', () => visibility(true));
      globalThis.addEventListener('pageshow', () => visibility(false));
    }
  }

  function envelope(out, t, len, volume, attack, pan, hold) {
    const g = gain(null, 0);
    if (pan && ctx.createStereoPanner) {
      const p = ctx.createStereoPanner();
      p.pan.value = pan;
      g.connect(p);
      p.connect(out);
    } else g.connect(out);
    attack = Math.min(attack, len * .46);
    const end = t + len;
    g.gain.setValueAtTime(0, t);
    g.gain.linearRampToValueAtTime(volume, t + attack);
    if (hold > 0) {
      g.gain.linearRampToValueAtTime(volume * .79, t + Math.max(attack, len * hold));
    }
    g.gain.exponentialRampToValueAtTime(.001 * volume, end);
    g.gain.linearRampToValueAtTime(0, end + .01);
    return g;
  }
  function tone(out, t, f, len, vol, kind = 'sine', attack = .004, pan = 0, end = 0, hold = 0, vib = 0) {
    const o = ctx.createOscillator();
    if (waves[kind]) o.setPeriodicWave(waves[kind]);
    else o.type = kind;
    o.frequency.setValueAtTime(f, t);
    if (end) o.frequency.exponentialRampToValueAtTime(end, t + len * .86);
    if (vib) {
      // 弦乐揉音由参数曲线完成，避免额外的振荡器。
      const curve = new Float32Array(Math.ceil(len * 35) + 2);
      const rate = rnd(4.4, 5.3) * 2 * Math.PI;
      for (let i = 0; i < curve.length; i++) {
        const dt = len * i / (curve.length - 1);
        curve[i] = vib * Math.min(1, dt * 3) * Math.sin(dt * rate);
      }
      o.detune.setValueCurveAtTime(curve, t, len);
    }
    o.connect(envelope(out, t, len, vol, attack, pan, hold));
    o.start(t);
    o.stop(t + len + .015);
  }
  function wash(out, t, f, len, vol, attack = .01, pan = 0, end = 0, q = .87) {
    const source = ctx.createBufferSource();
    source.buffer = haze;
    source.loop = true;
    const band = ctx.createBiquadFilter();
    band.type = 'bandpass';
    band.frequency.setValueAtTime(f, t);
    if (end) band.frequency.exponentialRampToValueAtTime(end, t + len * .8);
    band.Q.value = q;
    source.connect(band);
    band.connect(envelope(out, t, len, vol, attack, pan, 0));
    source.start(t, rnd(0, 1.8));
    source.stop(t + len + .015);
  }
  function chime(out, t, f, len, vol, pan = 0, bright = 1) {
    tone(out, t, f, len, vol, 'sine', .006, pan);
    tone(out, t, f * 2.007, len * .57, vol * .26 * bright, 'sine', .003, pan);
    tone(out, t, f * 3.97, len * .27, vol * .11 * bright, 'sine', .002, pan);
    if (f < 490) tone(out, t, f * 5.417, len * .17, vol * .075 * bright, 'sine', .004, pan);
  }
  function pick(out, t, f, vol, len, pan = 0, kind = 'felt') {
    tone(out, t, f, len, vol, kind, .008, pan, f * .998);
    tone(out, t, f * 2.003, len * .35, vol * .27, 'sine', .003, pan);
  }
  function drum(out, t, f, vol, len = .86, pan = 0) {
    tone(out, t, f * 1.39, len, vol, 'felt', .005, pan, f * .69);
    tone(out, t, f * 2.6, .17, vol * .37, 'wood', .002, pan, f);
    wash(out, t, 640, .22, vol * .77, .002, pan, 116);
  }
  function anvil(out, t, f, vol) {
    wash(out, t, 1800, .16, vol * 1.3, .003, .17, 530);
    for (const [r, gain] of [[1,.69],[1.405,.37],[2.916,.18],[4.69,.11]]) {
      tone(out, t, f * r, 1.25 / Math.sqrt(r), vol * gain, 'sine', .002, .19);
    }
  }

  // 两根略微失谐的琴弦与毡槌。高音更快收束，留出窗玻璃的余响。
  function piano(out,t,n,span,volume,pan) {
    const f=hz(n),len=(.64+span*1.15)*Math.min(1.17,1-(n-65)*.009);
    tone(out,t,f,len,volume,'piano',.009,pan,f*.998,.047);
    tone(out,t+.004,f*1.003,len*.75,volume*.25,'sine',.012,pan*.43,f*1.001);
    if(n<77)tone(out,t,f*2.008,len*.36,volume*.17,'sine',.005,pan);
  }
  function windowBeat(out,t,n,loud,long,pan) {
    // 指节敲到木窗，真实响度的重心在木框；第三声才能听清玻璃的音高。
    const f=hz(n);
    tone(out,t,f*.73,.125,.158*loud,'wood',.0019,pan,f*.315);
    tone(out,t+.006,f*.5,long ? .42 : .19,.103*loud,'felt',.004,pan,f*.406);
    wash(out,t,1250,.078,.149*loud,.002,pan,358,1.2);
    chime(out,t+.009,f,long?1.48:.218,.117*loud,pan,.52);
    tone(out,t+.03,f*1.496,long ? .948 : .133,.045*loud,'sine',.006,pan*.5);
    if(long)tone(out,t+.101,f*1.002,1.47,.052*loud,'air',.201,-pan,0,.2,4);
  }
  function voice(out,t,f,len,level,pan,kind) {
    tone(out,t,f*.997,len+.37,level,kind,Math.min(.192,len*.3),pan,f,Math.min(.84,len/(len+.4)),5);
    if(len>.9){
      tone(out,t+.065,f*1.003,len+.29,level*.31,'air',.154,-pan,f*.999,.63,3.5);
    }
  }
  function storyBeat(bus,song,tick,t) {
    const {beat,meter,bars}=narrative[song],i=tick%meter,bar=Math.floor(tick/meter);
    const j=bar%bars.length,loop=Math.floor(bar/bars.length),section=Math.floor(j/4);
    const {chord:c,melody}=bars[j],dur=beat*meter;
    const title=song==='title',letter=song==='prologue',trial=song==='verdict';
    const vigil=song==='ending0',run=song==='ending1',lights=song==='ending2',reply=song==='ending3';
    const quiet=letter||trial||vigil;
    const middle=j>=8&&j<16,final=j>=bars.length-8;
    const distant=loop%3===2&&j<4;
    const bloom=lights?j>=4:reply?j>=8:run?!final:title&&(middle||final);
    const weight=(distant ? .63 : 1)*(quiet ? .86 : 1)*[.94,1,.98,.88][j%4];
    const side=(section+loop)%2?1:-1;
    if(!i){
      const v=weight*(bloom ? .109 : .086),f=hz(c[0]);
      tone(bus,t+.01,f,dur*1.38,v,run?'bow':'felt',run ? .042 : .19,-.08,f*.998,.63);
      if(trial||vigil)tone(bus,t+.125,f*2,dur*1.45,.026,'bow',.37,.27,f*2.003,.5,3.1);
      // 先留空第三个和声音，副歌时再从两侧慢慢合拢。
      for(let h=1;h<=3;h++){
        if(h===2&&!bloom&&(!j||letter||distant))continue;
        const pan=[0,-.48,.25,.54][h],p=hz(c[h]);
        const amp=weight*(bloom ? .052 : .042)*(h===3 ? .76 : 1);
        tone(bus,t+.049*h,p*.998,dur*1.41,amp,trial||vigil?'bow':lights?'choir':'air',
          dur*(run ? .15 : .26),pan,p,.62,3.4);
        if(bloom&&h!==2)tone(bus,t+.18,p*1.004,dur*1.33,amp*.5,'bow',.51,-pan,p*1.001,.64,3);
      }
      if(!run){
        wash(bus,t,quiet?390:710,dur*1.51,trial ? .068 : .037,dur*.43,bar%2 ? .51 : -.51,183,1.7);
      }
      if((trial||reply&&j===0||title&&j%8===0)&&!distant){
        chime(bus,t+.015,f*2,trial?3.8:3.1,trial ? .108 : .071,.31,.67);
      }
      if((lights||reply)&&final&&j%2===0){
        wash(bus,t,4300,dur*.94,.037,.041,-.39,490);
      }
    }
    if(melody[i]){
      const [note,written]=melody[i],n=note+(distant&&note>=61?-12:0);
      // 第三十一响的第一页已有三下敲窗声。留三个八分音符再回应，
      // 末音延留到下一小节，第二个声部接住它。
      const l=reply&&j===0&&i===5?3:written;
      const f=hz(n),len=l*beat,accent=l>=3;
      const when=t+.009+rnd(0,.008),v=weight*rnd(.96,1.03)*(i===1 ? .87 : 1);
      // 短音用拨奏，拖长的音交给弓弦或笛。轮回时交换左右侧的回答。
      const solo=vigil?'cello':trial?'bow':lights?'choir':run?'pipe':
        reply&&middle?'pipe':(j+loop)%4<2?'cello':'air';
      const keyed=letter||!accent||(!bloom&&(title||reply))||distant||j%4===3;
      if(keyed){
        piano(bus,when,n,l===1?len*.58:len,(accent ? .159 : .134)*v,side*.18);
        if(accent&&(!quiet||j%2===0)){
          chime(bus,when+.018,f*1.001,Math.min(3.1,len*1.53),.044*v,-side*.29,.55);
        }
      }
      if(!keyed||accent||(run&&bloom)){
        voice(bus,when+(keyed ? .052 : 0),f,len*(l===1 ? .66 : .95),
          (keyed?(accent ? .066 : .043):.142)*v,-side*.127,solo);
      }
      if(accent&&bloom&&n>=67&&j%4!==3){
        voice(bus,when+.096,hz(n-12),len*.94,.046*v,side*.4,lights?'choir':'cello');
      }
      if(accent&&(title||vigil||reply||lights)&&j%4<2){
        chime(bus,when+beat*1.81,f,1.91,.026*v,-side*.68,.37);
      }
      if(reply&&j===1&&i<=2)windowBeat(bus,when,n-12,.39,accent,.43);
    }
    // 织体随着画面变化。时钟、脚步、琴弦和不同远近的窗灯。
    const order=meter===8?[0,1,2,3,1,2,3,2]:bar%2?[0,1,2,1,3,2]:[0,2,1,3,2,1];
    const k=order[i],n=c[k]+(k?0:12),when=t+rnd(.006,.019);
    if(trial||vigil){
      if(i===0||i===2||i===4&&trial){
        const pan=i===2 ? .38 : -.38;
        tone(bus,when,i===2?1080:821,.091,.024,'wood',.003,pan,551);
        wash(bus,when,1700,.082,.04,.003,pan,432);
      }
      if(trial&&(!i||i===1||middle&&i===4)){
        drum(bus,when,i?81:61,i ? .05 : .105,i ? .31 : .79,-.26);
      }
      if(i===0||i===3||middle&&i===5)pick(bus,when,hz(n),.071*weight,1.69,.32,'wood');
    }else if(run){
      const stride=i%3===0;
      pick(bus,when,hz(n),weight*(stride ? .107 : .065),.85,i%2 ? .26 : -.3,'wood');
      if(stride&&!distant){
        drum(bus,when,i?110:78,i ? .059 : .094,.48,-.18);
        if(middle)wash(bus,when,2350,.31,.069,.014,.29,470);
      }
    }else if(letter){
      if(!i||i===3||middle&&i===5)pick(bus,when,hz(n),.061,1.69,.29,'felt');
      if(j%4===3&&i===4)chime(bus,when,hz(c[2]+12),2.6,.038,-.42,.42);
    }else{
      if(!i||i===3||bloom&&(!final||i%2)||j%4===1&&i===5){
        const upper=lights&&j>=8&&i>3&&k!==3;
        const pan=i%2?-.43:.31;
        pick(bus,when,hz(n+(upper?12:0)),(!i ? .084 : .054)*weight,
          lights?2:1.39,pan,reply?'wood':'felt');
      }
      if((lights||reply)&&bloom&&i===meter-2&&j%2===1){
        chime(bus,when,hz(c[1]+12),2.24,.051,side*.59,.53);
      }
      if(reply&&final&&(!i||i===3))drum(bus,when,i?98:70,i ? .049 : .084,.74,.15);
    }
  }

  function playBeat(bus, song, tick, t) {
    if (Object.hasOwn(narrative,song)) return storyBeat(bus,song,tick,t);
    const { beat, meter, bars } = tracks[song];
    const bar = Math.floor(tick / meter), i = tick % meter;
    const part = bar % bars.length, cycle = Math.floor(bar / bars.length);
    const { chord: c, melody } = bars[part];
    const dur = meter * beat;
    const battle = song === 'boss', hot = song === 'forge', high = song === 'sky';
    const fire = song === 'camp', dawn = song === 'end', dark = song === 'forest';
    const section = Math.floor(part / 8), reprise = cycle % 2 === 1;
    const room = !battle && (section === 2 || (cycle % 3 === 2 && part < 8));
    if (!i) {
      const bass = hz(c[0]);
      tone(bus, t, bass, dur * 1.31, battle ? .149 : .111, hot || battle ? 'bow' : 'felt',
        fire ? .051 : .23, -.06, bass * .998, .62);
      for (let v = 1; v <= 3; v++) {
        const f = hz(c[v]);
        const gain = (fire ? .032 : battle ? .072 : .055) * (v === 3 ? .8 : 1);
        const pan = [-.44,.36,.09][v - 1];
        const kind = hot || battle ? 'horn' : high || dawn ? 'air' : 'bow';
        tone(bus, t + .032 * v, f * rnd(.997, 1.003), dur * 1.39, gain,
          kind, battle ? .12 : dur * .28, pan, f, .67, 3.2);
        if ((high || dawn || section === 1) && v > 1) {
          tone(bus, t + .19, f * 1.004, dur * 1.44, gain * .46, 'air',
            dur * .41, -pan, f * 1.002, .57);
        }
      }
      if (dark || hot || high) {
        wash(bus, t, hot ? 330 : 610, dur * 1.58, hot ? .093 : .042, dur * .44,
          bar % 2 ? -.47 : .47, hot ? 93 : 208, 1.9);
      }
      if (fire || hot) {
        for (let k = 0; k < (fire ? 6 : 3); k++) {
          wash(bus, t + rnd(0, dur), rnd(1080, 3700), rnd(.029, .113),
            rnd(.009, .039), .001, rnd(-.5, .5), 510);
        }
      }
      if (dark && bar % 3 !== 2) {
        const drop = hz(c[3]) * (bar % 2 ? 2 : 3);
        const when = t + rnd(.23, dur * .81);
        tone(bus, when, drop * .75, .24, .023, 'sine', .005, -.52, drop * 1.73);
        tone(bus, when + .148, drop, .47, .009, 'sine', .012, .61);
      }
    }
    if (melody[i] && !(cycle % 3 === 2 && part < 4)) {
      const [n, l] = melody[i], length = l * beat, f = hz(n);
      const v = (i === 0 ? 1.07 : i % 2 ? .91 : 1) * rnd(.93, 1.025);
      const when = t + rnd(.005, .026);
      const glass = dark && (section === (reprise ? 1 : 0) || section === 3);
      if (glass || dawn && section === 0 || fire && section === (reprise ? 0 : 1)) {
        pick(bus, when, f, .146 * v, 1.18 + length, -.12, fire ? 'wood' : 'felt');
        if (!fire) chime(bus, when + .016, f * 1.002, 1.14 + length * 1.4, .044 * v, .24, .6);
      } else {
        const voice = battle || hot ? 'horn' : fire || (dawn && reprise) ? 'bow' : 'pipe';
        tone(bus, when, f, length * 1.03 + .29, v * (room ? .11 : .144),
          voice, Math.min(length * .18, .185), .084, f * .999,
          Math.min(.81, length / (length + .37)), fire ? 8 : 5.6);
        if (l > 1 && (!room || battle)) {
          tone(bus, when + .027, f * .996, length + .38, .035 * v, 'air',
            .13, -.32, f * 1.002, .46, 4.9);
        }
        if (battle && section === 3) {
          tone(bus, when, f / 2, length + .18, .119 * v, 'bow', .044, -.29, 0, .56, 6);
        }
      }
      if (l >= 2 && (dark || high || dawn) && !room) {
        pick(bus, when + beat * 2.09, f, .027 * v, 1.65, .56);
      }
    }

    const when = t + rnd(.003, .018);
    if (battle || hot) {
      const accent = !i || i === 3 || i === 6;
      if (battle || accent || (section === 1 && i % 2 === 0)) {
        const idx = (section + cycle) % 2 ? [0,1,2,0,2,1,3,1] : [0,1,2,3,1,2,0,1];
        const n = c[idx[i]] + (idx[i] === 0 ? 12 : 0);
        tone(bus, when, hz(n), beat * 2.28, (accent ? .12 : .075) * (hot ? .74 : 1),
          hot ? 'wood' : 'bow', .016, i % 2 ? -.29 : .31, 0, .12);
      }
      if (!i || battle && (i === 3 || i === 6) || hot && i === 5) {
        drum(bus, t, i ? 94 : 65, (i ? .102 : .167) * (battle ? 1 : .68), i ? .55 : .93);
      }
      if (hot && i === 3 && part % 2 === 0 || battle && i === 4 && section !== 2) {
        anvil(bus, when, hz(c[1]) * 1.5, hot ? .058 : .048);
      }
      if (battle && part % 4 === 3 && i > 4) {
        drum(bus, when, 118 - i * 3, .052 + .013 * (i - 5), .365, -.23);
      }
      if (battle && !i && part % 4 === 0) wash(bus, t, 3900, 1.65, .079, .008, .32, 490);
    } else {
      const order = dawn ? [0,1,2,3,1,2,3,2] : (bar + cycle) % 2 ? [0,2,1,3,2,1] : [0,1,2,3,1,2];
      const idx = order[i];
      const n = c[idx] + (!idx ? 12 : 0);
      if (fire && (!room || i < 4)) {
        pick(bus, when, hz(n), (i % 3 ? .073 : .118) * rnd(.93, 1.05), 1.24, -.26, 'wood');
      } else if ((high || dawn) && (i % 2 || section === 1 || !i)) {
        pick(bus, when, hz(n + (section === 1 && i > 3 ? 12 : 0)),
          .068 * rnd(.8, 1.09), 1.87, i % 2 ? .34 : -.31);
      } else if (dark && (i === 0 || i === 3 || (section === 1 && i % 2))) {
        pick(bus, when, hz(n), i ? .057 : .082, 1.69, .31, 'ember');
      }
      if ((high || dawn || room) && part % 2 === 0 && i === meter - 2) {
        chime(bus, when, hz(c[2] + 12), 2.48, .039, -.56, .53);
      }
    }
  }

  function change() {
    if (!ctx) return;
    stopFatal();
    if (layer) {
      if (tail) fade(tail,0,.016);
      tail=layer.bus;
      retire(tail, .152);
    }
    if (cue && ctx.currentTime-cue.time>.105) {
      retire(cue.bus,.061);
      cue=null;
    }
    const story=Object.hasOwn(narrative,current);
    const bus = gain(music, 0);
    fade(bus, current === 'boss' ? .91 : 1, story ? .064 : current === 'boss' ? .09 : .31);
    layer = { bus, time: ctx.currentTime + (story ? .075 : .025), tick: story ? 0 : cursor[current] || 0 };
    pump();
  }
  function pump() {
    if (!ctx || !musicLevel || background || ctx.state !== 'running') return;
    const now = ctx.currentTime;
    const song = tracks[current];
    if (layer.time < now - .07) layer.time = now + .011;
    while (layer.time < now + .31) {
      playBeat(layer.bus, current, layer.tick, Math.max(layer.time, now + .002));
      layer.time += song.beat;
      layer.tick++;
      if (layer.tick % song.meter === 0) cursor[current] = layer.tick;
    }
  }
  function visibility(hidden) {
    if (hidden === background) return;
    if (hidden) stopFatal();
    background = hidden;
    masterLevel();
    clearTimeout(pauseTimer);
    if (hidden) {
      clearInterval(timer);
      pauseTimer = setTimeout(() => {
        if (background && ctx.state === 'running') ctx.suspend().catch(() => {});
      }, 60);
    } else {
      start();
      timer = setInterval(pump, 68);
    }
  }
  function start() {
    if (!ctx) {
      try { init(); } catch { ctx = null; return; }
    }
    if (ctx && !background && ctx.state !== 'running' && ctx.state !== 'closed') {
      ctx.resume().then(pump).catch(() => {});
    }
  }
  function scene(name) {
    if (current === name || !Object.hasOwn(tracks, name)) return;
    current = name;
    change();
  }
  function volume(m, s) {
    if (Number.isFinite(m)) musicLevel = limit(m);
    if (Number.isFinite(s)) fxLevel = limit(s);
    if (!ctx) return;
    if (!fxLevel && cue) { retire(cue.bus,.011); cue=null; }
    if (!fxLevel && returnCue) { retire(returnCue,.011); returnCue=null; }
    if (!fxLevel) stopFatal();
    masterLevel();
    fade(music, musicLevel);
    fade(fx, fxLevel);
    pump();
  }

  // The duel renderer calls each cue at the actual point of contact. The short
  // version has a separate voice so walking through weak enemies stays quiet.
  // Six short signatures. Each originates at the boss's side of the stage.
  // Leave space at the centre for the attack transient and the low drum.
  let lastCall=-1;
  function lord(i,beat){
    if(!ctx||!fxLevel||background||!Number.isInteger(i)||i<0||i>5)return;
    const t=ctx.currentTime+.004,enter=beat==='enter',p=.22;
    if(enter&&t-lastCall<.65)return;
    if(enter)lastCall=t;
    if(i===0){
      // The stag: two distant glass notes answered by a rush of leaves.
      if(enter){
        tone(fx,t,329.63,1.08,.148,'pipe',.092,p,328,.21,4);
        chime(fx,t+.045,987.77,.71,.068,-.1);
        chime(fx,t+.184,739.99,.91,.093,p);
      }else{
        wash(fx,t,330,.42,.21,.044,p,2350);
        pick(fx,t+.042,493.88,.13,.34,p,'wood');
        chime(fx,t+.095,987.77,.34,.056,-.12);
      }
    }else if(i===1){
      // A vaulted room, bone clicks, the weight of the crown.
      if(enter){
        chime(fx,t,146.83,1.27,.236,p,.72);
        tone(fx,t+.018,73.4,.94,.113,'choir',.105,-p,72,.32);
      }
      for(let j=0;j<4;j++){
        const s=t+(enter ? .064:.038)*j;
        pick(fx,s,[403,557,382,327][j],.124,.084,p-j*.086,'wood');
        wash(fx,s,1280,.056,.16,.002,p,513);
      }
    }else if(i===2){
      // Copper joint locking, then a piston.
      anvil(fx,t,enter?164.81:277.18,enter ? .193:.128);
      drum(fx,t+.045,enter?74:86,.267,.36,p);
      wash(fx,t+.061,220,enter ? .58:.29,.19,.03,p,1680);
    }else if(i===3){
      // Wind pulling into the furnace.
      wash(fx,t,2450,enter ? .63:.41,.35,.058,p,179,.53);
      wash(fx,t+.082,160,enter ? .66:.43,.36,.02,-.12,783,1.05);
      tone(fx,t+.024,enter?110:167,.49,.235,'ember',.046,p,52,.12);
      if(enter)tone(fx,t,152,.87,.08,'horn',.092,-p,106,.16);
    }else if(i===4){
      // A broken interval, reflected in two octaves.
      if(enter)for(const [j,hz] of [440,554.37,659.26].entries())
        tone(fx,t+.045*j,hz,.98,.068,'choir',.071,p-.2*j,0,.29,3.3);
      for(const [j,hz] of [1318.51,987.77,659.26].entries())
        chime(fx,t+j*(enter ? .092:.046),hz,enter ? .79:.47,.071,p-.16*j,.6);
      wash(fx,t,4020,.28,.129,.041,p,1800);
    }else{
      // The eclipse: a descending horn split into two voices.
      const len=enter?1.08:.48;
      tone(fx,t,138.59,len,.145,'horn',.037,p,58,.16);
      tone(fx,t+.018,103.83,len,.162,'cello',.05,-.12,49,.2);
      wash(fx,t+.017,689,len,.256,.039,p,120,.48);
      drum(fx,t+.103,63,.196,.4,0);
    }
  }

  let lastImpact = -1, lastQuick = -1;
  function duel(beat,skill=0) {
    if (!ctx || !fxLevel || background) return;
    const t=ctx.currentTime+.003, s=skill&3;
    if (beat==='quick') {
      if (t-lastQuick<.062) return;
      lastQuick=t;
      wash(fx,t,1500,.104,.16,.004,-.13,380);
      drum(fx,t+.012,108,.125,.14,.08);
      pick(fx,t+.028,[659,392,784,988][s],.088,.205,.13,'felt');
      return;
    }
    if (beat==='wind') {
      wash(fx,t,[380,215,650,885][s],.139,.12,.054,-.3,[3800,740,1320,3800][s]);
      if (s===2) pick(fx,t,494,.069,.17,-.15,'pipe');
      if (s===3) tone(fx,t,296,.142,.058,'air',.054,-.17,1180);
      return;
    }
    if (beat==='impact') {
      if(t-lastImpact<.06) return;
      const power=t-lastImpact<.23 ? .68 : 1;
      lastImpact=t;
      drum(fx,t,[101,78,123,71][s],.29*power,.21,.1);
      wash(fx,t,2350,.09,.29*power,.001,.14,170);
      if(s===0){
        tone(fx,t+.003,1160,.115,.11*power,'sine',.002,.2,378);
        wash(fx,t+.009,3330,.115,.205*power,.009,.22,515,1.3);
      }else if(s===1){
        tone(fx,t+.016,147,.351,.142*power,'ember',.008,.02,54);
        wash(fx,t+.01,705,.41,.348*power,.025,.23,120);
        wash(fx,t+.047,2650,.166,.131*power,.006,-.18,703);
      }else if(s===2){
        anvil(fx,t+.004,589,.124*power);
        chime(fx,t+.036,880,.241,.096*power,-.18,.45);
        wash(fx,t+.022,415,.18,.17*power,.027,.25,1807,2);
      }else{
        for(let i=0;i<3;i++)wash(fx,t+i*.027,3100-i*415,.101,.283*power,.001,i%2?-.31:.27,262);
        tone(fx,t+.004,935,.163,.165*power,'ember',.001,.15,66);
        drum(fx,t+.052,55,.16*power,.31);
      }
      return;
    }
    if(beat==='hurt'){
      pick(fx,t,182,.137,.15,-.2,'wood');
      wash(fx,t,937,.168,.226,.002,-.2,181);
      return;
    }
    if(beat==='finish'){
      drum(fx,t+.018,70,.171,.32);
      pick(fx,t+.082,293.66,.117,.48,.1,'cello');
      chime(fx,t+.139,587.33,.48,.066,-.2,.46);
    }
  }

  function stopFatal() {
    if (!fatalCue) return;
    retire(fatalCue,.012);
    fatalCue=null;
    scoreGate.gain.cancelScheduledValues(ctx.currentTime);
    fade(scoreGate,1,.12);
  }
  function lastStrike(t,hit) {
    // 只在实际撞击帧换声。倍速下会提前截断蓄势，跳过时不会补发撞击。
    if (fatalCue) retire(fatalCue,.012);
    const out=fatalCue=gain(fx);
    const level=scoreGate.gain;
    level.cancelScheduledValues(ctx.currentTime);
    level.setTargetAtTime(hit ? .135 : .31,t,hit ? .016 : .076);
    // 即使没有后续动画回调，配乐也能按音频时钟自行恢复。
    level.setTargetAtTime(1,t+(hit ? .72 : .87),.29);
    if (!hit) {
      // 风压先低后高。刀锋的擦声在常速的最后四分之一拍才靠近。
      wash(out,t,258,.78,.228,.198,.27,104,1.3);
      tone(out,t+.036,134,.78,.081,'felt',.241,.08,59,.55);
      wash(out,t+.083,465,.86,.221,.37,.18,2350,1.15);
      wash(out,t+.41,980,.52,.141,.22,-.08,3610,1.92);
      tone(out,t+.44,319,.404,.052,'ember',.172,-.08,532,.58);
      return;
    }
    // 护甲凹陷，铆钉断裂。低沉的冲击在中央，碎片朝骑士一侧散开。
    tone(out,t,116,.49,.334,'felt',.004,0,41,.084);
    tone(out,t+.003,245,.203,.147,'wood',.002,-.08,64);
    wash(out,t,2740,.134,.338,.0018,-.09,470);
    wash(out,t+.011,722,.339,.245,.009,-.14,113);
    for(const [f,len,v] of [[393,.354,.104],[617,.29,.084],[1327,.204,.057],[2191,.125,.034]]){
      tone(out,t+.004,f,len,v,'sine',.0025,-.14,f*.955);
    }
    wash(out,t+.043,1860,.13,.165,.002,-.29,594);
    wash(out,t+.091,3090,.142,.085,.004,-.38,915);
    // 把余响压成一缕短暂的耳鸣，在剑落地前留一小段空白。
    tone(out,t+.077,1531,.913,.024,'sine',.062,.04,1433,.31);
    wash(out,t+.088,1480,.85,.048,.078,-.06,701,2.6);
  }

  // 归营音效跨越两段场景。切换配乐时保留呼吸，跳过倒地时淡出未响完的心跳。
  function homeward(t,awake) {
    if (returnCue) retire(returnCue,.018);
    const out=returnCue=gain(fx,awake?1.55:1);
    if (!awake) {
      // 剑柄先着地，剑锋在石板上轻弹一下。泛音不取整倍数。
      wash(out,t,2560,.14,.12,.037,-.17,640);
      tone(out,t+.059,165,.26,.16,'wood',.004,-.2,59);
      wash(out,t+.059,1250,.15,.21,.002,-.2,310);
      for (const [f,span,v] of [[428,.58,.086],[733,.45,.058],[1597,.28,.041]]) {
        tone(out,t+.063,f,span,v,'sine',.003,-.16,f*.991);
      }
      wash(out,t+.153,2870,.119,.115,.002,-.29,940);
      tone(out,t+.154,744,.36,.038,'sine',.003,-.27,732);
      // 两次心搏逐渐变慢、变闷。薄薄一层中低频让小扬声器也能听清。
      for (const [dt,f,v] of [[.263,98,.202],[.39,112,.128],[.878,89,.108],[1.029,96,.057]]) {
        tone(out,t+dt,f,.262,v,'felt',.021,0,f*.54,.22);
        wash(out,t+dt,f*2.1,.185,v*.67,.013,0,74,1.36);
      }
      return;
    }
    // 一口气先近后远。火星从右侧蹦起，营地的窗铃轻轻答出两短一长。
    wash(out,t,536,.71,.172,.203,-.045,1340,1.22);
    wash(out,t+.05,1660,.63,.064,.216,.064,730,1.64);
    wash(out,t+.36,903,.58,.111,.129,0,318,1.14);
    for (const [dt,f,v] of [[.311,1120,.084],[.379,2470,.057],[.681,1460,.061]]) {
      wash(out,t+dt,f,.084,v,.003,.33,341);
    }
    tone(out,t+.449,hz(69),.22,.041,'ember',.017,-.19);
    tone(out,t+.574,hz(74),.23,.036,'ember',.019,.12);
    tone(out,t+.696,hz(76),.30,.039,'pipe',.026,.05,0,.31);
  }

  function play(id) {
    if (!ctx || !fxLevel || background) return;
    const t = ctx.currentTime + .006;
    const gap=id==='knock' ? .72 : id==='sunrise' ? .81 : id==='page' ? .091 : id==='step' ? .059 : .027;
    if (t - played[id] < gap) return;
    played[id] = t;
    const rise = (pitches, interval, vol, len, offset = 0) => {
      pitches.forEach((n, i) => chime(fx, t + offset + interval * i, hz(n), len,
        vol * (.94 ** i), (i - (pitches.length - 1) / 2) * .105, .75));
    };
    switch (id) {
      case 'fatalWind':
      case 'fatalHit':
        lastStrike(t,id==='fatalHit');
        break;
      case 'fallen':
      case 'awaken':
        stopFatal();
        homeward(t,id==='awaken');
        break;
      case 'knock': {
        // 让首次点击启动的总线先升到可听电平，再敲第一声。
        const out=dramaticBus(t),tap=t+.087;
        windowBeat(out,tap,57,1,false,-.17);
        windowBeat(out,tap+.227,62,.87,false,-.12);
        windowBeat(out,tap+.515,64,1.16,true,-.09);
        // 窗外传来的最后一音在屋内留下一层很薄的回声。
        chime(out,tap+.73,hz(64),1.31,.033,.41,.31);
        break;
      }
      case 'page': {
        const side=footPage++%2?1:-1;
        wash(fx,t,2540,.107,.093,.004,side*.31,789,1.8);
        wash(fx,t+.018,487,.302,.158,.052,side*.22,2130);
        wash(fx,t+.087,2870,.324,.122,.058,-side*.09,461);
        for(let j=0;j<4;j++){
          const z=t+.103+.028*j;
          wash(fx,z,rnd(960,2040),.045,.062,.003,side*(.24-.16*j),431);
        }
        tone(fx,t+.22,205,.181,.062,'felt',.017,-side*.31,88);
        wash(fx,t+.218,1372,.158,.11,.015,-side*.36,340);
        break;
      }
      case 'seal': {
        const out=dramaticBus(t);
        wash(out,t,1525,.18,.132,.028,.11,211);
        drum(out,t+.068,93,.207,.56);
        pick(out,t+.081,196,.104,.31,-.08,'wood');
        wash(out,t+.162,741,.28,.124,.026,.24,2206);
        for(let j=0;j<3;j++)wash(out,t+.22+j*.022,rnd(910,2100),.056,.089,.004,.21,323);
        chime(out,t+.214,hz(69),1.27,.096,-.31,.49);
        chime(out,t+.321,hz(74),1.65,.082,.34,.48);
        break;
      }
      case 'sunrise': {
        const out=dramaticBus(t);
        wash(out,t,196,2.16,.16,.367,-.29,2180,1.58);
        wash(out,t+.285,3790,2.77,.062,.29,.43,859);
        // 空五度与九度的光晕，不盖过各结尾自己的大、小调。
        [50,57,62,64,69,74].forEach((n,i)=>{
          const f=hz(n),pan=(i%2?1:-1)*(.145+i*.049);
          voice(out,t+.074*i,f,1.14+.091*i,.089-i*.006,pan,i===0?'cello':'choir');
        });
        [69,74,76].forEach((n,i)=>chime(out,t+.27+i*.216,hz(n),i===2?3.72:.87,
          .133-i*.012,(i-1)*.34,.58));
        chime(out,t+1.17,hz(81),2.83,.047,-.42,.35);
        break;
      }
      case 'click':
        pick(fx, t, rnd(510, 536), .091, .118, -.08, 'wood');
        wash(fx, t, 1670, .073, .10, .001);
        break;
      case 'close':
        tone(fx, t, 451, .143, .107, 'wood', .003, .08, 218);
        wash(fx, t, 991, .091, .092, .001);
        break;
      case 'step': {
        const pan = foot++ % 2 ? .146 : -.146;
        const f = rnd(175, 218);
        wash(fx, t, rnd(775, 1110), .104, .177, .005, pan, 301);
        tone(fx, t, f, .105, .094, 'wood', .004, pan, 66);
        wash(fx, t + rnd(.028, .044), rnd(1310, 1940), .107, .082, .004, pan, 580);
        break;
      }
      case 'blocked':
        drum(fx, t, 103, .137, .267);
        pick(fx, t + .026, 128, .133, .177, .13, 'wood');
        break;
      case 'gold':
        anvil(fx, t, rnd(844, 887), .108);
        chime(fx, t + .055, 1318.51, .57, .097, .12, .58);
        break;
      case 'key':
        rise([74,81], .077, .134, .59);
        anvil(fx, t + .014, 983, .076);
        break;
      case 'heal':
        wash(fx, t, 421, .96, .095, .14, -.08, 1490);
        tone(fx, t, 293.66, .69, .105, 'pipe', .11, 0, 587.33);
        rise([62,69,74,77], .079, .117, .917, .065);
        break;
      case 'gem':
        rise([74,81,86], .064, .121, .89);
        pick(fx, t, 293.66, .17, .75);
        break;
      case 'door':
        drum(fx, t, 96, .229, .43);
        anvil(fx, t + .055, 329, .106);
        tone(fx, t + .064, 147, .585, .115, 'bow', .067, -.19, 94);
        wash(fx, t + .053, 645, .68, .32, .09, -.19, 162);
        drum(fx, t + .287, 61, .217, .67, .17);
        break;
      case 'chest':
        pick(fx, t, 128, .226, .21, .09, 'wood');
        anvil(fx, t + .065, 442, .132);
        wash(fx, t + .051, 294, .86, .22, .12, 0, 1820);
        rise([62,69,74,78,81], .067, .146, 1.31, .105);
        break;
      case 'gear':
        drum(fx, t, 127, .151, .235);
        anvil(fx, t + .027, 393, .199);
        anvil(fx, t + .133, 588, .145);
        break;
      case 'level':
        tone(fx, t, 146.83, 1.72, .19, 'bow', .056);
        rise([62,66,69,74,81], .09, .174, 1.53);
        tone(fx, t + .351, 587.33, .832, .11, 'air', .085);
        break;
      case 'bell':
        drum(fx, t, 90, .161, .57);
        for (const [r, amp, len] of [[.5,.192,4.4],[1,.231,4],[1.195,.081,2.6],
          [1.508,.102,3],[2.018,.137,2.6],[2.69,.067,1.9],[3.85,.035,1.74],[5.07,.021,1]]) {
          tone(fx, t, 293.66 * r, len, amp, 'sine', .009, -.08);
          tone(fx, t + .16, 292.9 * r, len * .94, amp * .29, 'sine', .064, .33);
        }
        break;
      case 'stairs':
        [110,130.81,146.83].forEach((f, i) => pick(fx, t + i * .093, f, .196, .73, 0, 'wood'));
        wash(fx, t, 260, 1.09, .184, .198, .09, 1090);
        chime(fx, t + .27, 587.33, 1.3, .129, .15);
        break;
      case 'skill':
        wash(fx, t, 313, .68, .293, .087, -.21, 2860);
        tone(fx, t, 110, .496, .212, 'ember', .065, .09, 880);
        chime(fx, t + .101, 880, .63, .139, .18);
        break;
      // Accents sit just after the existing hit/hurt transients. Each is
      // shorter and softer than a full attack, so rapid chains stay legible.
      case 'strike-0':
        wash(fx, t + .013, 750, .148, .219, .016, -.23, 3810, 1.46);
        tone(fx, t + .052, rnd(909,1030), .162, .055, 'sine', .002, .29, 528);
        break;
      case 'strike-1':
        wash(fx, t + .019, 1840, .279, .287, .017, .25, 219);
        tone(fx, t + .027, 223, .23, .108, 'ember', .015, .14, 89);
        for (let i=0;i<3;i++) wash(fx,t+.076+i*.037,rnd(2270,3900),.05,.10,.002,rnd(-.3,.3),690);
        break;
      case 'strike-2':
      case 'parry':
        anvil(fx, t + .033, 734, .107);
        chime(fx, t + .075, 1174.66, .324, .072, -.24, .44);
        break;
      case 'strike-3':
        for (let i=0;i<3;i++) {
          wash(fx,t+.017+i*.041,rnd(2700,3510),.089,.214,.002,(i%2?-.36:.36),519);
        }
        tone(fx,t+.04,1491,.161,.07,'ember',.005,.21,129);
        break;
      // Seven short cadences echo the main D–A motif. All scheduled voices
      // use the effects bus, including the sustained harmonics after a cue.
      case 'reward-level':
        pick(fx, t, 146.83, .193, 1.18, -.12);
        wash(fx,t,420,.475,.189,.081,0,1800);
        rise([62,69,74,76,78,81],.061,.151,1.08,.025);
        tone(fx,t+.297,587.33,.965,.105,'air',.092,.17,0,.19,3);
        tone(fx,t+.301,293.66,1.087,.134,'bow',.086,-.12,0,.17,3);
        break;
      case 'reward-unlock':
        pick(fx,t,280,.161,.15,-.15,'wood');
        anvil(fx,t+.074,589,.099);
        wash(fx,t+.054,510,.741,.12,.159,.12,2640);
        rise([69,74,81,86],.084,.123,1.01,.109);
        tone(fx,t+.21,392,.948,.081,'pipe',.064,-.07,440);
        break;
      case 'temper':
      case 'ascend': {
        const prime=id==='ascend',out=dramaticBus(t);
        const hit=t+(prime ? .36 : .26);
        wash(out,t,175,hit-t+.14,.25,.133,0,2830,1.26);
        tone(out,t,85,hit-t+.02,.129,'bow',.087,0,271);
        drum(out,hit,80,.323,.39);
        anvil(out,hit+.003,prime?440:370,.183);
        const notes=prime?[57,62,69,74,78]:[57,64,69];
        notes.forEach((m,i)=>chime(out,hit+.044+i*.069,hz(m),1.12,.137,(i-1)*.1,.64));
        if(prime)tone(out,hit+.019,146.83,1.14,.17,'cello',.036,-.22);
        break;
      }
      case 'reward-forge':
        drum(fx,t,108,.188,.481);
        anvil(fx,t+.012,370,.153);
        anvil(fx,t+.174,553,.127);
        wash(fx,t+.125,290,.64,.192,.105,.13,2153);
        chime(fx,t+.234,739.99,1.13,.12,-.18,.53);
        pick(fx,t+.244,185,.144,.93,-.26,'ember');
        break;
      case 'reward-synergy':
        // The left voice ascends and the right descends into the same note.
        for (let i=0;i<4;i++) {
          const pan=.43-i*.13;
          chime(fx,t+.08*i,hz([62,65,69,74][i]),.85,.093,-pan,.6);
          chime(fx,t+.034+.08*i,hz([84,81,77,74][i]),.84,.079,pan,.58);
        }
        tone(fx,t+.23,220,1.14,.143,'air',.109,0,0,.26,4.8);
        tone(fx,t+.248,440,1.008,.084,'bow',.062,.09,0,.18,3);
        break;
      case 'reward-boss':
        drum(fx,t,67,.243,1.1);
        drum(fx,t+.186,102,.155,.49,.14);
        wash(fx,t+.09,470,.917,.161,.108,.24,2170);
        [50,57,65,69].forEach((n,i)=>
          tone(fx,t+.058*i,hz(n),1.42,.122,'horn',.036,(i-1.5)*.157,0,.24,4));
        rise([69,72,77],.088,.13,1.21,.219);
        break;
      case 'reward-rank':
        drum(fx,t+.034,96,.162,.661);
        [57,62,66,69,74].forEach((n,i) => {
          const when=t+[0,.095,.18,.31,.46][i];
          tone(fx,when,hz(n),i===4?1.09:.61,.141,'horn',.024,-.17,0,.21,3.4);
          pick(fx,when+.016,hz(n+12),.082,.736,.21);
        });
        chime(fx,t+.475,880,1.11,.097,.04,.6);
        break;
      case 'reward-gift':
        tone(fx,t,174.61,1.29,.116,'air',.062,0,0,.34,3);
        wash(fx,t,270,.911,.16,.122,-.2,3310);
        [53,60,65,69,72,76,81].forEach((n,i)=>
          pick(fx,t+.045*i,hz(n),.134-.009*i,.788,.11*(i-3)));
        chime(fx,t+.311,1046.5,1.17,.123,-.12,.64);
        chime(fx,t+.53,1567.98,.86,.083,.29,.47);
        break;
      case 'hit':
        wash(fx, t, 3130, .229, .364, .017, -.18, 291);
        anvil(fx, t + .026, rnd(607, 758), .129);
        drum(fx, t + .033, rnd(108, 136), .278, .317);
        break;
      case 'hurt':
        wash(fx, t, 796, .368, .39, .007, .105, 148);
        tone(fx, t, rnd(173, 201), .366, .226, 'bow', .004, .08, 54);
        drum(fx, t, 75, .263, .53);
        break;
      case 'kill':
        wash(fx, t, 1311, .72, .273, .018, -.119, 168);
        drum(fx, t, 82, .243, .578);
        tone(fx, t + .046, 368, .42, .108, 'ember', .027, .18, 73);
        rise([57,62,69], .053, .089, .79, .117);
        break;
      case 'boss':
        drum(fx, t, 67, .296, 1.7);
        wash(fx, t, 889, 2.39, .267, .29, .091, 132);
        for (const f of [73.42,110,146.83,155.56]) {
          tone(fx, t, f * .9, 2.46, .129, 'horn', .25, .05, f, .29, 7);
        }
        break;
      case 'lose':
        stopFatal();
        [69,65,64,62,50].forEach((n, i) => {
          pick(fx, t + .317 * i, hz(n), .196, 2.73, -.19);
          tone(fx, t + .317 * i, hz(n) / 2, 2.71, .112, 'bow', .18, .14);
        });
        break;
      case 'win':
        drum(fx, t, 68, .261, 1.65);
        rise([57,62,64,66,69,74], .181, .211, 2.25);
        [50,57,62,66].forEach((n, i) =>
          tone(fx, t + .51 + i * .067, hz(n), 3.31, .098, 'horn', .21, .126, 0, .31, 5));
        break;
      case 'story':
        wash(fx, t, 1823, .377, .147, .026, -.18, 538);
        pick(fx, t + .036, 293.66, .114, 1.137);
        pick(fx, t + .146, 440, .09, 1.34);
        break;
      case 'warp':
        wash(fx, t, 184, 1.21, .321, .281, -.11, 2412);
        for (const f of [146.83,220,293.66]) {
          tone(fx, t, f, .93, .112, 'air', .179, .18, f * 4);
          chime(fx, t + .279, f * 2, 1.32, .095, -.15);
        }
        break;
    }
  }
  globalThis.Sound = Object.freeze({ start, scene, play, volume, duel, lord });
})();
