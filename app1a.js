const $ = (s) => document.querySelector(s)
const $$ = (s) => Array.from(document.querySelectorAll(s))
const PHASES = [
  {
    id: 'abertura',
    title: 'FASE ABERTURA',
    sub: '',
    slots: [{ idx: 0, num: 1, name: 'Painel — KM inicial', sub: '1600px • q0.85', isPainel: true }],
  },
  {
    id: 'exterior',
    title: 'FASE EXTERIOR',
    sub: '',
    slots: [
      { idx: 1, num: 2, name: 'Frente', sub: 'Para-choque, placa e faróis' },
      { idx: 2, num: 3, name: 'Traseira', sub: 'Para-choque e lanternas' },
      { idx: 3, num: 4, name: 'Lateral esquerda', sub: 'Lateral completa do veículo' },
      { idx: 4, num: 5, name: 'Lateral direita', sub: 'Lateral completa do veículo' },
    ],
  },
  {
    id: 'pneus',
    title: 'FASE PNEUS',
    sub: 'uma foto por posição — não uma foto do bloco',
    slots: [
      { idx: 5, num: 6, name: 'Pneu P01', code: 'P-CPG3164-P01', isTire: true },
      { idx: 6, num: 7, name: 'Pneu P02', code: 'P-CPG3164-P02', isTire: true },
      { idx: 7, num: 8, name: 'Pneu P03', code: 'P-CPG3164-P03', isTire: true },
      { idx: 8, num: 9, name: 'Pneu P04', code: 'P-CPG3164-P04', isTire: true },
      { idx: 9, num: 10, name: 'Pneu P05', code: 'P-CPG3164-P05', isTire: true },
      { idx: 10, num: 11, name: 'Pneu P06', code: 'P-CPG3164-P06', isTire: true },
    ],
  },
  {
    id: 'interior',
    title: 'FASE INTERIOR',
    sub: '',
    slots: [{ idx: 11, num: 12, name: 'Interior', sub: 'Cabine, assentos e painel geral' }],
  },
  {
    id: 'fechamento',
    title: 'FASE FECHAMENTO',
    sub: '',
    slots: [
      {
        idx: 12,
        num: 13,
        name: 'Painel — KM final',
        sub: '1600px • q0.85 (prova de KM)',
        isFinal: true,
      },
    ],
  },
]

const ALL_SLOTS = []
PHASES.forEach((p) => p.slots.forEach((s) => ALL_SLOTS.push({ ...s, phaseId: p.id })))

let captured = new Array(13).fill(false)
captured[0] = true
captured[1] = true
captured[2] = true
let done = 3

let catalogStale = false
let kmInicialValue = '187430'
let kmInicialVal = 187430

let fechamentoMode = 'valido'
let rolloverChecked = false

let permMode = 'definitiva'

let currentScreen = 'login',
  sendState = 'sync',
  queueOpen = false,
  failCards = [
    {
      placa: 'RIO2A45',
      os: 'OS-20261109-3311',
      att: 10,
      mb: '1,8',
      err: 'network request failed',
      checklist: 'chk_rio2a45_0901',
      slotCount: 8,
      photoHashes: 8,
      hashesComplete: true,
      slots: [
        'painel_inicial',
        'frente',
        'traseira',
        'lat_esq',
        'lat_dir',
        'pneus',
        'interior',
        'painel_final',
      ],
    },
    {
      placa: 'FRK7B12',
      os: 'OS-20261108-2204',
      att: 10,
      mb: '2,1',
      err: 'timeout after 30s',
      checklist: 'chk_frk7b12_0811',
      slotCount: 7,
      photoHashes: 5,
      hashesComplete: false,
      slots: ['frente', 'traseira', 'lat_esq', 'lat_dir', 'pneus', 'interior', 'painel'],
    },
  ]
let diskMb = 18.4,
  diskCount = 13
let vehicles = [
  { p: 'CPG3164', m: 'Volvo FH 540', a: 2021, k: '150.000 km', s: 'Liberado', c: 'green' },
  { p: 'RIO2A45', m: 'Scania R450', a: 2020, k: '187.400 km', s: 'Liberado', c: 'green' },
  { p: 'FRK7B12', m: 'Mercedes Actros', a: 2019, k: '210.900 km', s: 'Manut.', c: 'amber' },
  { p: 'MXP4C88', m: 'VW Constellation', a: 2022, k: '98.200 km', s: 'Liberado', c: 'green' },
  { p: 'JQL9D31', m: 'Ford Cargo 2429', a: 2020, k: '165.100 km', s: 'Liberado', c: 'green' },
]
let motoristas = [
  { n: 'Gestor Bio Instinto', u: 'admin', cnh: '—', s: 'ADMIN', c: 'orange' },
  { n: 'Carlos Silva', u: 'carlos.silva', cnh: '1234567890', s: 'ATIVO', c: 'green' },
  { n: 'Ana Pereira', u: 'ana.pereira', cnh: '2345678901', s: 'ATIVO', c: 'green' },
]
let nonceLast = 1750,
  nonceLog = []

function esc(s) {
  return String(s == null ? '' : s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}
function parseKm(v) {
  if (v == null) return null
  const d = String(v).replace(/[^0-9]/g, '')
  if (!d) return null
  const n = parseInt(d, 10)
  return Number.isFinite(n) ? n : null
}
function fmtKm(n) {
  const v = parseKm(n)
  return v === null ? '—' : v.toLocaleString('pt-BR')
}

function toast(msg, type) {
  const z = $('#toasts')
  const t = document.createElement('div')
  t.className = 'toast' + (type === 'ok' ? ' ok' : type === 'err' ? ' err' : '')
  t.textContent = msg
  z.appendChild(t)
  requestAnimationFrame(() => t.classList.add('show'))
  setTimeout(() => {
    t.classList.remove('show')
    setTimeout(() => t.remove(), 220)
  }, 2200)
}
function go(name) {
  const map = {
    login: 's-login',
    home: 's-home',
    abertura: 's-abertura',
    check: 's-check',
    fechamento: 's-fechamento',
    success: 's-success',
    fail: 's-fail',
    pipe: 's-pipe',
    permissao: 's-permissao',
    grant: 's-grant',
    admin: 's-admin',
    'admin-mot': 's-admin',
    liberacao: 's-liberacao',
    fila: 's-fila',
    auditoria: 's-auditoria',
  }
  $$('.screen').forEach((s) => s.classList.remove('active'))
  const target = $('#' + map[name])
  if (target) {
    target.classList.add('active')
    target.scrollTop = 0
  }
  if (name === 'admin') {
    gxGo('dash')
  }
  if (name === 'home') {
    renderHome()
  }
  if (name === 'abertura') {
    renderAbertura()
  }
  if (name === 'check') {
    chkRender()
  }
  if (name === 'fechamento') {
    renderFechamento()
  }
  if (name === 'success') {
    renderSuccess()
    startCountdown()
  }
  if (name === 'permissao') {
    renderPermissao()
  }
  if (name === 'fail') {
    renderFail()
  }
  currentScreen = name
  $('#map-list').classList.remove('open')
  $$('#map-list button').forEach((b) =>
    b.classList.toggle(
      'on',
      b.dataset.go === name &&
        (!b.dataset.gx || b.dataset.gx === (typeof gxState !== 'undefined' ? gxState.view : null)),
    ),
  )
}
document.addEventListener('click', (e) => {
  const g = e.target.closest('[data-go]')
  if (g) {
    e.preventDefault()
    go(g.dataset.go)
    if (g.dataset.gx) {
      try {
        gxState.view = g.dataset.gx
        gxGo(g.dataset.gx)
      } catch (err) {}
    }
  }
})
$('#map-btn').addEventListener('click', () => $('#map-list').classList.toggle('open'))

$('#eye').addEventListener('click', () => {
  const p = $('#lg-pass')
  p.type = p.type === 'password' ? 'text' : 'password'
})
$('#forgot').addEventListener('click', () => toast('Solicite a redefinição ao gestor da frota'))
const CONTAS = [
  { u: 'carlos.silva', p: 'Bio@2024', papel: 'motorista', nome: 'Carlos Silva' },
  { u: 'ana.pereira', p: 'Bio@2024', papel: 'motorista', nome: 'Ana Pereira' },
  { u: 'admin', p: 'Admin@2024', papel: 'gestor', nome: 'Administrator' },
]
const LOCK_MAX_TENT = 5,
  LOCK_JANELA_MS = 15 * 60 * 1000
let loginFalhas = {},
  sessao = null

function loginBloqueado(u) {
  const r = loginFalhas[u]
  if (!r) return false
  if (Date.now() - r.ts > LOCK_JANELA_MS) {
    delete loginFalhas[u]
    return false
  }
  return r.n >= LOCK_MAX_TENT
}
function loginErro(msg) {
  const el = $('#lg-err')
  el.textContent = msg
  el.style.display = msg ? 'block' : 'none'
}
function autenticar() {
  const u = ($('#lg-user').value || '').trim().toLowerCase()
  const p = $('#lg-pass').value || ''
  if (!u || !p) {
    loginErro('Informe usuário e senha.')
    return
  }
  if (loginBloqueado(u)) {
    const resta = Math.ceil((LOCK_JANELA_MS - (Date.now() - loginFalhas[u].ts)) / 60000)
    loginErro(
      'Conta temporariamente bloqueada por excesso de tentativas. Tente em ' +
        resta +
        ' min ou fale com o gestor.',
    )
    return
  }
  const c = CONTAS.find((x) => x.u === u && x.p === p)
  if (!c) {
    const r = loginFalhas[u] || { n: 0, ts: Date.now() }
    r.n++
    r.ts = Date.now()
    loginFalhas[u] = r
    const resta = LOCK_MAX_TENT - r.n
    loginErro(
      resta > 0
        ? 'Usuário ou senha incorretos. Tentativas restantes: ' + resta + '.'
        : 'Conta bloqueada por 15 minutos após ' + LOCK_MAX_TENT + ' tentativas.',
    )
    $('#lg-pass').value = ''
    return
  }
  delete loginFalhas[u]
  loginErro('')
  sessao = { u: c.u, papel: c.papel, nome: c.nome }
  $('#lg-pass').value = ''
  go(c.papel === 'gestor' ? 'admin' : 'check')
}
$('#btn-login').addEventListener('click', autenticar)
$('#lg-pass').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') autenticar()
})
$('#lg-user').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') $('#lg-pass').focus()
})
$('#btn-gestor').addEventListener('click', () => {
  $('#lg-user').value = 'admin'
  $('#lg-pass').value = 'Admin@2024'
  autenticar()
})
$$('.btn-ghost').forEach((b) => {
  if (b.textContent.trim() === 'entrar como motorista') {
    b.addEventListener('click', () => {
      $('#lg-user').value = 'carlos.silva'
      $('#lg-pass').value = 'Bio@2024'
      autenticar()
    })
  }
})
$('#btn-logout').addEventListener('click', () => go('login'))
$('#go-pipe').addEventListener('click', () => go('pipe'))
$('#btn-start-check').addEventListener('click', () => go('abertura'))
$('#plate-chip').addEventListener('click', () => toast('Veículo atual: CPG3164 (Volvo FH 540)'))
$('#btn-new').addEventListener('click', () => {
  captured = new Array(13).fill(false)
  captured[0] = true
  captured[1] = true
  captured[2] = true
  done = 3
  go('home')
})
$('#btn-see-queue').addEventListener('click', () => {
  setSend('send', true)
  go('home')
  queueOpen = true
  renderHome()
})
$('#btn-apply-pipe').addEventListener('click', () => toast('Pipeline atualizado', 'ok'))
$('#btn-forcar').addEventListener('click', () => toast('Envio forçado · 6 slots na onda', 'ok'))
$('#btn-ver-payload').addEventListener('click', () =>
  toast('Payload: fileUri, sha256 e bytes preservados', 'ok'),
)
$('#btn-copiar-json').addEventListener('click', () => toast('JSON do manifesto copiado', 'ok'))
$('#btn-compartilhar').addEventListener('click', () =>
  toast('Manifesto pronto para compartilhar', 'ok'),
)
;(function () {
  const panel = $('#tst-panel')
  $('#tst-open').addEventListener('click', () => panel.classList.add('open'))
  $('#tst-close').addEventListener('click', () => panel.classList.remove('open'))
  const state = new Array(12).fill(false)
  $$('.tst-chk').forEach((b) =>
    b.addEventListener('click', () => {
      const k = +b.dataset.tk
      state[k] = !state[k]
      b.querySelector('.tst-box').classList.toggle('ok', state[k])
      b.querySelector('.tst-box').textContent = state[k] ? '✓' : ''
      $('#tst-count').textContent = state.filter(Boolean).length + ' de 12 aprovados'
    }),
  )
})()

function renderStrip() {
  const m = {
    sync: ['p-green', 'dot', 'SINCRONIZADO'],
    send: ['p-cyan', 'dot pulse', 'ENVIANDO • 2 NA FILA'],
    wait: ['p-amber', 'dot hollow', 'AGUARDANDO LOGIN • 2 PARADOS'],
    fail: ['p-red', 'dot', 'FALHAS PENDENTES • 2'],
  }
  const c = {
    sync: 'rgba(46,204,113,.08)',
    send: 'rgba(0,198,255,.08)',
    wait: 'rgba(255,180,0,.08)',
    fail: 'rgba(255,82,82,.08)',
  }[sendState]
  const b = $('#strip')
  b.style.background = c
  b.style.borderColor = {
    sync: 'var(--green)',
    send: 'var(--cyan)',
    wait: 'var(--amber)',
    fail: 'var(--red)',
  }[sendState]
  const [cls, dcls, txt] = m[sendState]
  $('#strip-chip').innerHTML =
    '<span class="pill ' + cls + '"><span class="' + dcls + '"></span>' + txt + '</span>'
  $('#strip-caret').textContent = queueOpen ? '▴' : '▾'
  $$('#demo-seg button').forEach((x) =>
    x.classList.toggle(
      'on',
      x.dataset.state === sendState || (x.dataset.state === 'sync' && sendState === 'sync'),
    ),
  )
}
function setSend(s, silent) {
  sendState = s
  renderStrip()
  renderQueue()
}
$$('#demo-seg button').forEach((b) =>
  b.addEventListener('click', () => {
    const st =
      b.dataset.state === 'sync'
        ? 'sync'
        : b.dataset.state === 'send'
          ? 'send'
          : b.dataset.state === 'wait'
            ? 'wait'
            : 'fail'
    sendState = st
    renderHome()
  }),
)
$('#strip').addEventListener('click', () => {
  queueOpen = !queueOpen
  renderHome()
})

function jobCard(i) {
  const f = failCards[i]
  if (sendState === 'wait') {
    return (
      '<div class="job amber"><div class="row"><span class="mono" style="font-size:11px;color:var(--muted)">CHECKLIST.FINALIZE</span><span class="pill p-amber">Pausado</span></div><div class="mono" style="font-size:15px;font-weight:800;margin:4px 0">' +
      (i ? 'RIO2A45' : 'CPG3164') +
      '</div><div class="caption">pausado: auth • tentativas ' +
      (i ? '2' : '2') +
      '/10 preservadas</div></div>'
    )
  }
  if (sendState === 'send') {
    const pct = i ? 10 : 20,
      nxt = i ? '4s' : '12s',
      att = i ? 1 : 2
    return (
      '<div class="job" style="border-color:var(--line)"><div class="row"><span class="mono" style="font-size:11px;color:var(--muted)">CHECKLIST.FINALIZE</span></div><div class="mono" style="font-size:15px;font-weight:800;margin:4px 0">' +
      (i ? 'RIO2A45' : 'CPG3164') +
      '</div><div class="thin"><i style="width:' +
      pct +
      '%"></i></div><div class="caption mt8">tentativa ' +
      att +
      '/10 • próxima em ' +
      nxt +
      '</div></div>'
    )
  }
  if (sendState === 'fail') {
    const err = i ? 'timeout after 30s' : 'network request failed'
    return (
      '<div class="job red"><div class="row"><span class="mono" style="font-size:11px;color:var(--muted)">CHECKLIST.FINALIZE</span></div><div class="mono" style="font-size:15px;font-weight:800;margin:4px 0">' +
      (i ? 'FRK7B12' : 'RIO2A45') +
      '</div><div class="caption" style="color:var(--red)">' +
      err +
      '</div></div>'
    )
  }
  return ''
}
function renderQueue() {
  const q = $('#queue')
  if (!queueOpen) {
    q.style.display = 'none'
    return
  }
  q.style.display = 'block'
  let inner = ''
  if (sendState === 'wait') {
    inner =
      '<div class="card" style="border-color:var(--amber);background:#1d1a0c;margin-top:10px;padding:12px"><div class="label-cap" style="color:var(--amber)">Offline grant expirado há 3h</div><p class="caption" style="color:#fff">Offline grant expirado há 3h. Jobs pausados, não falharam. Nenhuma tentativa foi consumida.</p></div>'
  }
  inner += jobCard(0) + jobCard(1)
  if (sendState === 'sync') {
    inner =
      '<p class="caption" style="margin-top:10px">Nenhum job pendente. Último envio às 06:41.</p>'
  }
  inner +=
    '<p class="caption mt12">Pausa por autenticação não consome tentativa. Sem este tratamento, um token expirado queima a fila inteira.</p>'
  inner +=
    '<div class="grid2 mt8"><button class="btn btn-primary btn-sm" id="btn-renew" style="height:42px;width:100%">Renovar acesso</button><button class="btn btn-ghost btn-sm" id="btn-open-grant" style="height:42px;width:100%" data-go="grant">abrir grant</button></div>'
  inner +=
    '<div class="grid2 mt8"><button class="btn btn-ghost btn-sm" data-go="fila" style="height:38px;width:100%">Fila de envio</button><button class="btn btn-ghost btn-sm" data-go="auditoria" style="height:38px;width:100%">Auditoria</button></div>'
  $('#queue-body').innerHTML = inner
  $('#queue-count').textContent = sendState === 'sync' ? '0 jobs' : '2 jobs'
  const r = $('#btn-renew')
  if (r)
    r.addEventListener('click', () => {
      if (sendState === 'wait') {
        toast('renovando grant…')
        setTimeout(() => {
          sendState = 'send'
          renderHome()
          toast('grant renovado • drenando fila', 'ok')
        }, 2000)
      } else toast('Acesso já válido')
    })
}
