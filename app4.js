function gxValidaPlaca(e) {
  const v = e.target.value.toUpperCase()
  e.target.value = v
  const msg = $('#gx-vmsg')
  if (/^[A-Z]{3}[0-9][A-Z][0-9]{2}$/.test(v)) {
    msg.className = 'gx-ok'
    msg.textContent = 'formato Mercosul'
  } else if (/^[A-Z]{3}[0-9]{4}$/.test(v)) {
    msg.className = 'gx-ok'
    msg.textContent = 'formato antigo'
  } else {
    msg.className = 'gx-err'
    msg.textContent = 'placa incompleta'
  }
}
function gxSaveVeh() {
  const p = $('#gx-vplaca').value
  if (!/^([A-Z]{3}[0-9][A-Z][0-9]{2}|[A-Z]{3}[0-9]{4})$/.test(p)) {
    toast('Placa incompleta', 'err')
    return
  }
  toast('Veículo ' + esc(p) + ' cadastrado', 'ok')
  gxGo('frota')
}
function gxNovoMot() {
  return (
    '<div class="gx-card"><div class="gx-field"><label for="gx-mnome">Nome</label><input class="gx-inp" id="gx-mnome" placeholder="Ana Souza" autocomplete="off"></div>' +
    '<div class="gx-field"><label for="gx-mlogin">Login</label><input class="gx-inp mono" id="gx-mlogin" placeholder="ana.souza" autocomplete="off"></div>' +
    '<div class="gx-field"><label for="gx-mcnh">CNH</label><input class="gx-inp mono" id="gx-mcnh" placeholder="00000000000" inputmode="numeric" autocomplete="off"><div id="gx-mmsg" class="gx-err">informe os 11 dígitos da CNH</div></div>' +
    '<div class="gx-field"><label for="gx-mtel">Telefone</label><input class="gx-inp mono" id="gx-mtel" placeholder="(19) 99999-0000" inputmode="tel" autocomplete="off"></div>' +
    '<div class="gx-note">Senha gerada no provisionamento e exibida uma única vez.</div>' +
    '<button class="btn btn-primary" id="gx-save-mot" style="height:44px">CADASTRAR MOTORISTA</button></div>'
  )
}
function gxValidaMot() {
  const nome = ($('#gx-mnome') || {}).value || ''
  const login = ($('#gx-mlogin') || {}).value || ''
  const cnh = ($('#gx-mcnh') || {}).value || ''
  const msg = $('#gx-mmsg')
  if (!msg) return false
  if (!nome.trim()) {
    msg.className = 'gx-err'
    msg.textContent = 'informe o nome'
    return false
  }
  if (!/^[a-z0-9]([a-z0-9._-]{2,30})$/i.test(login.trim())) {
    msg.className = 'gx-err'
    msg.textContent = 'login inválido (mín. 3, sem espaço)'
    return false
  }
  if (!/^[0-9]{11}$/.test(cnh.replace(/\D/g, ''))) {
    msg.className = 'gx-err'
    msg.textContent = 'CNH precisa de 11 dígitos'
    return false
  }
  msg.className = 'gx-ok'
  msg.textContent = 'dados válidos'
  return true
}
function gxSaveMot() {
  if (!gxValidaMot()) {
    toast('Confira os dados do motorista', 'err')
    return
  }
  const login = $('#gx-mlogin').value.trim().toLowerCase()
  if (CONTAS.some((c) => c.u === login)) {
    toast('Este login já existe', 'err')
    return
  }
  toast('Motorista cadastrado · senha exibida uma vez', 'ok')
  gxGo('mot')
}

$$('#gx-nav .gx-item').forEach((b) => b.addEventListener('click', () => gxGo(b.dataset.gx)))

$('#btn-nonce').addEventListener('click', () => {
  const v = parseInt($('#nonce').value, 10)
  if (isNaN(v)) {
    toast('Informe um número', 'err')
    return
  }
  if (v > nonceLast) {
    nonceLast = v
    nonceLog.unshift(
      '<div class="recline"><span class="tick">✓</span><span class="mono" style="color:var(--green)">nonce ' +
        v +
        ' → aceito • digest gravado</span></div>',
    )
  } else {
    nonceLog.unshift(
      '<div class="recline"><span class="cross">✕</span><span class="mono" style="color:var(--red)">nonce ' +
        v +
        ' → 409 nonce_replay</span></div>',
    )
  }
  $('#nonce-log').innerHTML = nonceLog.slice(0, 6).join('')
  $('#nonce').value = nonceLast
})

const CHK_LIGHTS = [
  ['Farol Baixo', 1],
  ['Farol Alto', 1],
  ['Seta Esq', 2],
  ['Seta Dir', 2],
  ['Alerta', 1],
  ['Freio', 2],
  ['Ré', 2],
  ['Posição', 2],
  ['Neblina', 2],
  ['Placa', 1],
  ['Milha', 1],
  ['Luz interna', 1],
  ['Painel', 1],
  ['Buzina', 2],
]
const CHK_PLATES = [
  'CPG3164',
  'JKP0D97',
  'JKP2D47',
  'LLQ6J63',
  'GWH2F09',
  'OGI9E88',
  'RBQ8C44',
  'RCL2B39',
  'SCY1J57',
  'TFU3C83',
  'JIG7J68',
  'PBK7F20',
  'SCI0J79',
  'SCO8D79',
  'SCT7B41',
  'SDA4H88',
  'SDA5I18',
  'SDD1J28',
  'SDM9J79',
  'TBF5I00',
  'TGG7F37',
  'SDA4G78',
]

let chkPlate = 'CPG3164'
let chkTires = new Array(6).fill(false)
let chkLights = new Array(CHK_LIGHTS.length).fill(false)
let chkFluids = { oleo: null, agua: null }
let chkCrit = false

function chkLightsTotal() {
  let c = 0
  CHK_LIGHTS.forEach((g, i) => {
    if (chkLights[i]) c += g[1]
  })
  return c
}
function chkTireCount() {
  return placaTem6Pneus(chkPlate) ? 6 : 4
}

function chkRenderLights() {
  const box = $('#chk-lights')
  if (!box) return
  box.innerHTML = CHK_LIGHTS.map((g, i) => {
    const on = chkLights[i]
    const col = on ? '#22c55e' : '#2a3a52'
    return (
      '<button type="button" class="chk-light" data-i="' +
      i +
      '" aria-pressed="' +
      (on ? 'true' : 'false') +
      '" style="background:#1a2436;border:1.5px solid ' +
      col +
      ';border-radius:14px;aspect-ratio:1;padding:6px;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;cursor:pointer;color:#fff">' +
      '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="' +
      (on ? '#22c55e' : '#8FA6C9') +
      '" stroke-width="2"><circle cx="12" cy="12" r="5"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2"/></svg>' +
      '<span style="font-size:10px;font-weight:700;text-align:center;line-height:1.1">' +
      esc(g[0]) +
      (on ? ' ✓' : '') +
      '</span>' +
      '<span style="font-size:9px;color:#8FA6C9">· ' +
      g[1] +
      '</span></button>'
    )
  }).join('')
  $$('.chk-light').forEach((el) =>
    el.addEventListener('click', () => {
      const i = +el.dataset.i
      chkLights[i] = !chkLights[i]
      chkRender()
    }),
  )
}

function chkRenderFluids() {
  const box = $('#chk-fluids')
  if (!box) return
  const fl = [
    ['oleo', 'Óleo do Motor'],
    ['agua', 'Água/Arrefecimento'],
  ]
  const opts = [
    ['ok', 'OK', '#22c55e'],
    ['comp', 'Completar', '#f59e0b'],
    ['crit', 'Crítico', '#dc2626'],
  ]
  box.innerHTML = fl
    .map((f) => {
      const cur = chkFluids[f[0]]
      return (
        '<div style="background:#1a2436;border:1px solid #2a3a52;border-radius:14px;padding:10px"><div style="color:#fff;font-weight:700;font-size:12px;margin-bottom:8px">' +
        f[1] +
        '</div><div style="display:flex;gap:4px">' +
        opts
          .map((o) => {
            const on = cur === o[0]
            return (
              '<button type="button" class="chk-fluid" data-k="' +
              f[0] +
              '" data-v="' +
              o[0] +
              '" aria-pressed="' +
              (on ? 'true' : 'false') +
              '" style="flex:1;height:36px;border-radius:999px;border:1px solid ' +
              (on ? o[2] : '#2a3a52') +
              ';background:' +
              (on ? o[2] : 'transparent') +
              ';color:' +
              (on ? '#06121F' : '#8FA6C9') +
              ';font-size:10px;font-weight:800;cursor:pointer">' +
              o[1] +
              '</button>'
            )
          })
          .join('') +
        '</div></div>'
      )
    })
    .join('')
  $$('.chk-fluid').forEach((el) =>
    el.addEventListener('click', () => {
      const k = el.dataset.k,
        v = el.dataset.v
      chkFluids[k] = chkFluids[k] === v ? null : v
      chkRender()
    }),
  )
}

function chkRender() {
  const luzes = chkLightsTotal()

  const lc = $('#chk-lights-count')
  if (lc) lc.textContent = chkLights.filter(Boolean).length + ' grupos · ' + luzes + '/21'

  const crit = $('#chk-crit')
  if (crit) crit.style.display = chkCrit ? 'block' : 'none'

  chkRenderLights()
  chkRenderFluids()
  renderSlots()

  const fotosOK = captured.every(Boolean)
  const fluidosOK = !!chkFluids.oleo && !!chkFluids.agua
  const luzesOK = luzes >= 21
  const pode = fotosOK && fluidosOK && luzesOK && !chkCrit

  const btn = $('#chk-next')
  if (btn) {
    btn.disabled = !pode
    btn.textContent = pode
      ? 'Continuar para Validação →'
      : fotosOK
        ? 'Faltam itens obrigatórios'
        : 'Faltam fotos (' + captured.filter(Boolean).length + '/13)'
  }
  const foot = $('#chk-foot')
  if (foot) foot.style.color = pode ? '#22c55e' : '#8FA6C9'
}

function chkRenderPlates() {
  const dd = $('#chk-dd')
  if (!dd) return
  dd.innerHTML = CHK_PLATES.map(
    (p, i) =>
      '<button type="button" class="chk-pl" data-p="' +
      p +
      '" style="display:block;width:100%;text-align:left;background:none;border:0;color:' +
      (p === chkPlate ? '#38bdf8' : '#fff') +
      ';padding:8px;font-family:ui-monospace,Menlo,monospace;font-size:12px;cursor:pointer;border-radius:8px">Bio ' +
      String(i + 1).padStart(2, '0') +
      ' · ' +
      esc(p) +
      '</button>',
  ).join('')
  $$('.chk-pl').forEach((b) =>
    b.addEventListener('click', () => {
      chkPlate = b.dataset.p
      chkTires = new Array(6).fill(false)
      captured = new Array(13).fill(false)
      done = 0
      const pl = $('#chk-plate')
      if (pl) pl.textContent = chkPlate + ' ▼'
      const dd2 = $('#chk-dd')
      if (dd2) dd2.style.display = 'none'
      chkRenderPlates()
      chkRender()
    }),
  )
}

function chkDemoSet(n) {
  const total = ALL_SLOTS.length
  const k = Math.max(0, Math.min(n, total))
  captured = captured.map((_, i) => i < k)
  done = k
  const tp = chkTireCount()
  chkTires = new Array(6).fill(false).map((_, i) => k >= total && i < tp)
  if (k === 0) {
    chkLights = new Array(CHK_LIGHTS.length).fill(false)
    chkFluids = { oleo: null, agua: null }
  }
  if (k >= total) {
    chkLights = new Array(CHK_LIGHTS.length).fill(true)
    chkFluids = { oleo: 'ok', agua: 'ok' }
  }
  chkRender()
}

function chkInit() {
  const pl = $('#chk-plate')
  if (pl) {
    pl.textContent = chkPlate + ' ▼'
    pl.addEventListener('click', () => {
      const d = $('#chk-dd')
      if (d) d.style.display = d.style.display === 'block' ? 'none' : 'block'
    })
  }
  const nx = $('#chk-next')
  if (nx)
    nx.addEventListener('click', () => {
      if (nx.disabled) return
      toast('Checklist validado', 'ok')
      go('fechamento')
    })
  const sim = $('#chk-sim')
  if (sim)
    sim.addEventListener('click', () => {
      chkCrit = !chkCrit
      toast(chkCrit ? 'Sulco crítico simulado' : 'Sulco normal', chkCrit ? 'err' : 'ok')
      chkRender()
    })
  $$('.chk-demo').forEach((b) => b.addEventListener('click', () => chkDemoSet(+b.dataset.demo)))
  chkRenderPlates()
  chkRender()
}

const _gxBindOrig = gxBind
gxBind = function () {
  _gxBindOrig()
  apvBind()
}

chkInit()
renderFail()
go('login')
