import { useEffect, useRef, useState } from 'react';

type IconName = 'pen' | 'eraser' | 'star' | 'undo' | 'redo' | 'download' | 'trash' | 'heart' | 'spark' | 'arrow';
function Icon({ name, className = 'h-5 w-5' }: { name: IconName; className?: string }) {
  const paths: Record<IconName, string> = {
    pen: 'm15 5 4 4M4 20l4-1L20 7a2.8 2.8 0 0 0-4-4L4 15z',
    eraser: 'm14 4 6 6a2 2 0 0 1 0 3l-7 7H7l-5-5a2 2 0 0 1 0-3l9-8a2 2 0 0 1 3 0ZM7 9l8 8M13 20h9',
    star: 'm12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2-5.6-3-5.6 3 1.1-6.2L3 9.6l6.2-.9z',
    undo: 'M9 5 4 10l5 5M4 10h10a6 6 0 0 1 0 12',
    redo: 'm15 5 5 5-5 5m5-5H10a6 6 0 0 0 0 12',
    download: 'M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5',
    trash: 'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
    heart: 'M20.8 4.6a5.5 5.5 0 0 0-7.8 0L12 5.7l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.6a5.5 5.5 0 0 0 0-7.8Z',
    spark: 'm12 3 2.2 6.8L21 12l-6.8 2.2L12 21l-2.2-6.8L3 12l6.8-2.2zM21 2v4m-2-2h4',
    arrow: 'M4 12h16m-6-6 6 6-6 6',
  };
  return <svg className={`${className} shrink-0`} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={paths[name]} /></svg>;
}

function Snoopy({ className = 'h-24 w-24', variant = 'sit' }: { className?: string; variant?: 'sit' | 'sleep' }) {
  return (
    <svg viewBox="0 0 140 140" className={`${className} shrink-0`} fill="none" stroke="#34536b" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <ellipse cx="71" cy="128" rx="45" ry="4" fill="#dceaf4" stroke="none" />
      <g transform={variant === 'sleep' ? 'translate(5 28) rotate(-17 70 70)' : undefined}>
        <path d="M60 78c-15 5-20 22-17 35l-10 6c-6 5 0 9 7 9h48c10 0 13-6 4-9l-9-3c9-16 4-30-7-37" fill="#fffefa" />
        <path d="M83 103c18 2 23-8 20-14M57 97l-4 21m14-19 3 20M45 128v-5m7 5v-5m25 5v-5" />
        <path d="M72 29C53 21 42 33 43 48c-14-3-24 3-22 15 2 11 17 15 36 13 10 12 33 9 39-5 8-19-4-37-24-42Z" fill="#fffefa" />
        <path d="M79 34c17-2 24 9 19 28-3 11-8 15-14 10-8-7-1-20-5-38Z" fill="#34536b" />
        <ellipse cx="24" cy="56" rx="7" ry="5" fill="#34536b" />
        {variant === 'sleep' ? <path d="m54 48 6 2 6-3" /> : <ellipse cx="58" cy="46" rx="1.8" ry="3.1" fill="#34536b" stroke="none" />}
        <path d="M37 67c8 4 18 3 24-1" />
        <path d="m54 79 25 2-2 7-24-3z" fill="#90bad7" />
        <path d="m74 87 7 9 5-6-8-8" fill="#90bad7" />
        <path d="m65 102 5-7 5 7-5 6z" fill="#34536b" stroke="none" />
      </g>
      {variant === 'sleep' && <g stroke="#628aaa" strokeWidth="2"><path d="M106 29h10l-10 11h10m4-29h12l-12 13h12" /></g>}
    </svg>
  );
}

type Point = { x: number; y: number };
type Stroke = { points: Point[]; color: string; size: number; tool: string };
const colors = ['#487ba4', '#82b9d9', '#b5d8e8', '#31576f', '#8dacc7', '#75b5b8', '#9ec89b', '#f1d66f', '#edac65', '#ed9bc0', '#3c3b46', '#ffffff'];
const buttonClass = 'min-h-11 rounded-xl transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-700 disabled:opacity-40 disabled:cursor-not-allowed';

export default function App() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawing = useRef<number | null>(null);
  const [started, setStarted] = useState(false);
  const [strokes, setStrokes] = useState<Stroke[]>([]);
  const [future, setFuture] = useState<Stroke[]>([]);
  const [tool, setTool] = useState('pen');
  const [color, setColor] = useState(colors[0]);
  const [size, setSize] = useState(20);
  const [paper, setPaper] = useState('#fffefa');
  const [notice, setNotice] = useState('');
  const [confirmClear, setConfirmClear] = useState(false);

  useEffect(() => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, 1400, 900);
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    for (const stroke of strokes) {
      ctx.globalCompositeOperation = stroke.tool === 'eraser' ? 'destination-out' : 'source-over';
      ctx.globalAlpha = stroke.tool === 'pen' ? 0.48 : 1;
      ctx.shadowColor = stroke.tool === 'pen' ? stroke.color : 'transparent';
      ctx.shadowBlur = stroke.tool === 'pen' ? stroke.size * 0.18 : 0;
      ctx.strokeStyle = stroke.color;
      ctx.fillStyle = stroke.color;
      ctx.lineWidth = stroke.size;
      if (stroke.tool === 'star') {
        const { x, y } = stroke.points[0];
        ctx.beginPath();
        for (let i = 0; i < 10; i++) {
          const angle = i * Math.PI / 5 - Math.PI / 2;
          const radius = i % 2 === 0 ? stroke.size * 3 + 12 : stroke.size * 1.3 + 5;
          const px = x + Math.cos(angle) * radius;
          const py = y + Math.sin(angle) * radius;
          if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fill();
      } else {
        ctx.beginPath();
        stroke.points.forEach((p, i) => i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
        if (stroke.points.length === 1) {
          ctx.arc(stroke.points[0].x, stroke.points[0].y, stroke.size / 2, 0, Math.PI * 2);
          ctx.fill();
        } else ctx.stroke();
      }
    }
    ctx.globalCompositeOperation = 'source-over';
    ctx.globalAlpha = 1;
    ctx.shadowBlur = 0;
  }, [strokes, started]);

  useEffect(() => {
    if (!notice) return;
    const timeout = window.setTimeout(() => setNotice(''), 3500);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  function point(e: React.PointerEvent<HTMLCanvasElement>): Point {
    const rect = e.currentTarget.getBoundingClientRect();
    return { x: (e.clientX - rect.left) * 1400 / rect.width, y: (e.clientY - rect.top) * 900 / rect.height };
  }
  function start(e: React.PointerEvent<HTMLCanvasElement>) {
    if (e.button !== 0 || drawing.current !== null) return;
    e.preventDefault();
    const firstPoint = point(e);
    e.currentTarget.setPointerCapture(e.pointerId);
    drawing.current = e.pointerId;
    setFuture([]);
    setConfirmClear(false);
    setStrokes(prev => [...prev, { points: [firstPoint], color, size: tool === 'eraser' ? size * 4 : size, tool }]);
  }
  function move(e: React.PointerEvent<HTMLCanvasElement>) {
    if (drawing.current !== e.pointerId || tool === 'star') return;
    const p = point(e);
    setStrokes(prev => prev.map((s, i) => i === prev.length - 1 ? { ...s, points: [...s.points, p] } : s));
  }
  function stop(e: React.PointerEvent<HTMLCanvasElement>) {
    if (drawing.current !== e.pointerId) return;
    drawing.current = null;
    if (e.currentTarget.hasPointerCapture(e.pointerId)) e.currentTarget.releasePointerCapture(e.pointerId);
  }
  function undo() {
    if (!strokes.length) return;
    setFuture(prev => [...prev, strokes[strokes.length - 1]]);
    setStrokes(prev => prev.slice(0, -1));
  }
  function redo() {
    if (!future.length) return;
    setStrokes(prev => [...prev, future[future.length - 1]]);
    setFuture(prev => prev.slice(0, -1));
  }
  function save() {
    const output = document.createElement('canvas');
    output.width = 1400; output.height = 900;
    const ctx = output.getContext('2d');
    if (!ctx || !canvasRef.current) return;
    ctx.fillStyle = paper;
    ctx.fillRect(0, 0, 1400, 900);
    ctx.drawImage(canvasRef.current, 0, 0);
    const a = document.createElement('a');
    a.download = 'para-sophia-minha-arte.png';
    a.href = output.toDataURL('image/png');
    a.click();
    setNotice('Sua arte está pronta para baixar!');
  }

  if (!started) return (
    <div className="relative isolate flex min-h-dvh flex-col overflow-x-hidden bg-[#edf5fa] font-sans text-[#34536b]">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_15%_20%,#cce1ef_0%,transparent_42%),radial-gradient(ellipse_at_90%_80%,#c7dfee_0%,transparent_45%)]" />
      <header className="px-6 py-5 md:px-12"><span className="font-display text-xl font-bold">para sophia.</span></header>
      <main className="relative mx-auto flex w-full max-w-5xl flex-1 items-center justify-center px-6 py-16">
        <Snoopy className="absolute left-3 top-2 h-24 w-24 -rotate-12 md:left-8 md:top-12 md:h-36 md:w-36" />
        <div className="relative w-full max-w-xl rounded-[48%_48%_18px_18px/14%_14%_18px_18px] border border-white bg-[#fffefa] px-5 py-14 text-center shadow-[0_16px_70px_#477b9d12] md:px-12 md:py-16">
          <h1 className="font-display text-5xl font-extrabold leading-tight tracking-tight md:text-6xl">jogo para<br />a <span className="text-[#507f9f]">sophia</span></h1>
          <p className="mt-5 text-sm text-[#526e82]">(se você não é a sophia, não jogue)</p>
          <button onClick={() => setStarted(true)} className={`${buttonClass} mx-auto mt-8 flex min-w-48 items-center justify-center gap-4 bg-[#507e9f] px-8 py-4 font-bold text-white shadow-[0_4px_0_#365f7d] hover:bg-[#3e6988]`}>Iniciar <Icon name="arrow" /></button>
          <Snoopy variant="sleep" className="absolute -bottom-8 right-0 h-28 w-28 rotate-6 md:-right-14 md:h-40 md:w-40" />
        </div>
        <Icon name="star" className="absolute bottom-12 left-8 h-8 w-8 -rotate-12 text-[#7097b2] md:left-24" />
        <Icon name="heart" className="absolute right-6 top-8 h-7 w-7 rotate-12 text-[#7097b2] md:right-20 md:top-20" />
      </main>
      <div className="h-12" aria-hidden="true" />
    </div>
  );

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#edf4f8] font-sans text-[#34536b] selection:bg-sky-200">
      <header className="border-b border-[#d7e4ed] bg-white/80 px-5 md:px-10">
        <div className="mx-auto flex min-h-18 max-w-[1440px] items-center justify-between gap-4">
          <button onClick={() => setStarted(false)} className="flex min-h-11 items-center gap-3 rounded-xl text-left focus-visible:ring-2 focus-visible:ring-sky-700" aria-label="Voltar ao início">
            <Snoopy className="h-12 w-12" />
            <h1 className="font-display text-2xl font-bold tracking-tight">para sophia<span className="text-[#628dad]">.</span></h1>
          </button>
          <button onClick={() => setStarted(false)} className={`${buttonClass} px-3 text-sm hover:bg-sky-50`}>Início</button>
        </div>
      </header>

      <main className="mx-auto max-w-[1440px] px-3 pb-6 pt-4 md:px-8">
        <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
          <div className="relative">
            <h2 className="font-display text-xl font-bold tracking-tight md:text-2xl">Quadro de aquarela</h2>
          </div>
          <button onClick={save} className={`${buttonClass} flex items-center gap-2.5 bg-[#507e9f] px-5 py-3 text-sm font-semibold text-white shadow-[0_4px_0_#365f7d] hover:bg-[#3e6988]`}><Icon name="download" /> Salvar minha arte</button>
        </div>

        <div className="grid items-start gap-4 lg:grid-cols-[224px_minmax(0,1fr)]">
          <aside className="order-2 grid min-w-0 grid-cols-1 gap-4 rounded-[22px] border border-[#d7e4ed] bg-white p-4 sm:grid-cols-2 lg:order-1 lg:grid-cols-1">
            <section className="sm:col-span-2 lg:col-span-1">
              <h3 className="mb-2 text-sm font-bold">Ferramentas</h3>
              <div className="grid grid-cols-3 gap-2 lg:grid-cols-1">
                {([['pen', 'Aquarela'], ['eraser', 'Borracha'], ['star', 'Carimbos']] as const).map(([id, label]) => (
                  <button key={id} onClick={() => setTool(id)} aria-pressed={tool === id} className={`${buttonClass} flex items-center justify-center gap-2 border px-2 py-2.5 text-sm lg:justify-start lg:px-3 ${tool === id ? 'border-[#bcd5e6] bg-[#e9f3f9] font-semibold text-[#365f7d]' : 'border-transparent text-[#526e82] hover:bg-[#f0f6fa]'}`}><Icon name={id} /><span>{label}</span></button>
                ))}
              </div>
            </section>
            <section className="border-t border-[#d7e4ed] pt-3">
              <h3 className="mb-2 text-sm font-bold">Cores</h3>
              <div className="grid grid-cols-6 lg:grid-cols-4">
                {colors.map(c => <button key={c} aria-label={`Selecionar cor ${c}`} aria-pressed={color === c} onClick={() => { setColor(c); if (tool === 'eraser') setTool('pen'); }} className={`${buttonClass} flex min-w-0 items-center justify-center`}><span className={`h-7 w-7 rounded-full border border-black/10 ${color === c ? 'ring-2 ring-[#628dad] ring-offset-[3px]' : ''}`} style={{ background: c }} /></button>)}
              </div>
              <label className="mt-3 flex min-h-11 cursor-pointer items-center gap-2 text-sm text-[#526e82]"><span className="relative h-6 w-6 overflow-hidden rounded-full bg-[conic-gradient(#ed9bc0,#f1d66f,#9ec89b,#85a8da,#b6a0dc,#ed9bc0)]"><input aria-label="Escolher outra cor" type="color" value={color} onChange={e => setColor(e.target.value)} className="absolute inset-0 h-full w-full cursor-pointer opacity-0" /></span>Mais cores</label>
            </section>
            <section className="border-t border-[#d7e4ed] pt-3">
              <div className="mb-4 flex items-center justify-between"><label htmlFor="brush-size" className="text-sm font-bold">Tamanho do traço</label><span className="text-xs text-[#526e82]">{size} px</span></div>
              <input id="brush-size" type="range" min="2" max="60" value={size} onChange={e => setSize(Number(e.target.value))} className="h-11 w-full cursor-pointer accent-[#507e9f]" />
              <div className="mt-1 flex items-center justify-between px-1 text-[#507e9f]"><span className="h-1.5 w-1.5 rounded-full bg-current" /><span className="h-4 w-4 rounded-full bg-current" /></div>
            </section>
            <section className="border-t border-[#d7e4ed] pt-3">
              <h3 className="mb-2 text-sm font-bold">Cor do papel</h3>
              <div className="flex gap-1">{['#fffefa', '#f2f8fc', '#e4f0f7', '#edf5ef'].map(c => <button key={c} aria-label={`Papel ${c}`} aria-pressed={paper === c} onClick={() => setPaper(c)} className={`${buttonClass} flex w-11 items-center justify-center`}><span style={{ background: c }} className={`h-7 w-7 rounded-lg border ${paper === c ? 'border-[#628dad] ring-2 ring-[#d5e7f3]' : 'border-[#cbdce7]'}`} /></button>)}</div>
            </section>
            <div className="hidden justify-center lg:flex"><Snoopy variant="sleep" className="h-20 w-20" /></div>
          </aside>

          <section className="order-1 flex min-w-0 flex-col overflow-hidden rounded-[22px] border border-[#cbdce8] bg-white shadow-[0_4px_20px_#34536b08] lg:order-2 lg:sticky lg:top-4" aria-label="Quadro de aquarela">
            <div className="flex min-h-16 flex-wrap items-center justify-between gap-1 border-b border-[#ece7f0] px-3 md:px-5">
              <div className="flex items-center gap-1">
                <button onClick={undo} disabled={!strokes.length} aria-label="Desfazer" title="Desfazer" className={`${buttonClass} flex w-11 items-center justify-center text-[#526e82] hover:bg-sky-50`}><Icon name="undo" /></button>
                <button onClick={redo} disabled={!future.length} aria-label="Refazer" title="Refazer" className={`${buttonClass} flex w-11 items-center justify-center text-[#526e82] hover:bg-sky-50`}><Icon name="redo" /></button>
                <span className="mx-3 h-5 w-px bg-[#d7e4ed]" /><span className="hidden text-sm text-[#526e82] sm:block">Desenho livre</span>
              </div>
              <button onClick={() => { if (confirmClear) { setFuture([]); setStrokes([]); setConfirmClear(false); } else setConfirmClear(true); }} disabled={!strokes.length} className={`${buttonClass} flex items-center gap-2 px-3 text-sm text-[#526e82] hover:bg-sky-50`}><Icon name="trash" className="h-4 w-4" />{confirmClear ? 'Confirmar limpeza?' : 'Limpar'}</button>
            </div>
            <div className="relative flex flex-1 items-center justify-center bg-[#dceaf3] bg-[radial-gradient(ellipse_at_top_left,#ecf5fc,transparent_65%)] p-3 md:p-6">
              <span aria-hidden="true" className="pointer-events-none absolute left-4 top-2 z-20 h-5 w-12 -rotate-12 bg-[#b9d0de]/70 md:left-6 md:top-4" />
              <span aria-hidden="true" className="pointer-events-none absolute bottom-2 right-4 z-20 h-5 w-12 -rotate-12 bg-[#b9d0de]/70 md:bottom-4 md:right-6" />
              <div className="relative w-full overflow-hidden rounded-sm border-[8px] border-[#fffefa] shadow-[0_5px_18px_#34536b20]" style={{ backgroundColor: paper, backgroundImage: 'repeating-linear-gradient(15deg, #6389a008 0px, #6389a008 1px, transparent 1px, transparent 3px), repeating-linear-gradient(95deg, #6389a006 0px, #6389a006 1px, transparent 1px, transparent 4px)' }}>
                <canvas ref={canvasRef} width={1400} height={900} onPointerDown={start} onPointerMove={move} onPointerUp={stop} onPointerCancel={stop} onLostPointerCapture={() => { drawing.current = null; }} aria-label="Tela de desenho livre. Arraste o dedo, mouse ou caneta para desenhar." className={`relative z-10 block aspect-[14/9] w-full touch-none select-none ${tool === 'eraser' ? 'cursor-cell' : 'cursor-crosshair'}`} />
              </div>
            </div>
            <div className="flex min-h-11 items-center justify-between gap-3 px-4 text-xs text-[#526e82]"><span>Use o dedo, mouse ou caneta.</span><span className="hidden sm:inline">Aquarela digital · papel texturizado</span></div>
          </section>
        </div>

      </main>
      <div aria-live="polite" className={notice ? 'fixed bottom-6 left-1/2 z-30 -translate-x-1/2 rounded-2xl bg-[#34536b] px-6 py-4 text-sm text-white shadow-lg' : 'sr-only'}>{notice}</div>
    </div>
  );
}
