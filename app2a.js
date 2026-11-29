function renderPermissao() {
  $$('#demo-perm-seg button').forEach((b) => b.classList.toggle('on', b.dataset.pmode === permMode))
  const badge = $('#perm-header-badge')
  const box = $('#perm-content')

  if (permMode === 'primeira') {
    badge.className = 'pill p-amber'
    badge.textContent = 'Câmera necessária'
    box.innerHTML =
      '<div class="cam-icon-box"><svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--cyan)" stroke-width="2"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><circle cx="12" cy="13" r="4"/></svg></div>' +
      '<h2 class="title" style="text-align:center;margin-top:10px">Precisamos da câmera</h2>' +
      '<p class="sub" style="text-align:center;margin-bottom:20px">A câmera é necessária para registrar o estado do veículo.</p>' +
      '<div class="card"><p class="caption" style="color:#cfe0f5">Fotos de para-choque, pneus, interior e odômetro comprovam o estado do veículo na abertura e fechamento da jornada.</p></div>' +
      '<button class="btn btn-primary mt16" id="btn-perm-grant">PERMITIR ACESSO</button>'

    $('#btn-perm-grant').addEventListener('click', () => {
      toast('Permissão de câmera concedida', 'ok')
      go('check')
    })
  } else {
    badge.className = 'pill p-red'
    badge.textContent = 'Câmera bloqueada'
    box.innerHTML =
      '<div class="cam-icon-box">' +
      '<svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="var(--red)" stroke-width="2"><path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z"/><line x1="2" y1="2" x2="22" y2="22"/></svg>' +
      '</div>' +
      '<h2 class="title" style="text-align:center;margin-top:10px">Libere o acesso à câmera</h2>' +
      '<p class="sub" style="text-align:center;margin-bottom:16px">A permissão foi bloqueada e o sistema não vai perguntar de novo. Sem a câmera não é possível registrar o estado do veículo.</p>' +
      '<div class="card">' +
      '<div class="label-cap">Como reativar no aparelho</div>' +
      '<div class="recline mt8"><span class="mono" style="color:var(--cyan);font-weight:700">1</span><span style="font-size:13px">Abra Configurações</span></div>' +
      '<div class="recline"><span class="mono" style="color:var(--cyan);font-weight:700">2</span><span style="font-size:13px">Permissões</span></div>' +
      '<div class="recline"><span class="mono" style="color:var(--cyan);font-weight:700">3</span><span style="font-size:13px">Câmera → Permitir</span></div>' +
      '</div>' +
      '<button class="btn btn-primary mt12" id="btn-perm-settings">ABRIR CONFIGURAÇÕES</button>' +
      '<div style="text-align:center;margin-top:12px">' +
      '<button class="btn-link" id="btn-perm-retry" style="color:var(--muted)">tentar novamente</button>' +
      '<div class="caption" style="font-size:10px;margin-top:4px">não tem efeito neste estado — o sistema não exibe mais o diálogo</div>' +
      '</div>'

    $('#btn-perm-settings').addEventListener('click', () =>
      toast('Abrindo Ajustes do sistema…', 'ok'),
    )
    $('#btn-perm-retry').addEventListener('click', () =>
      toast('Diálogo nativo suprimido pelo SO. Acesse as Configurações.', 'err'),
    )
  }
}
$$('#demo-perm-seg button').forEach((b) =>
  b.addEventListener('click', () => {
    permMode = b.dataset.pmode
    renderPermissao()
  }),
)

function renderSuccess() {
  $('#success-thumbs').innerHTML = ALL_SLOTS.map(
    (s, i) =>
      '<div><div class="thumb" style="width:100%;height:auto;aspect-ratio:1"></div><div class="caption mono" style="text-align:center;font-size:10px;margin-top:4px">' +
      (i + 1) +
      '</div></div>',
  ).join('')
}
let cdTimer = null
function startCountdown() {
  clearInterval(cdTimer)
  let n = 6
  const el = $('#countdown')
  el.textContent = n + 's'
  cdTimer = setInterval(() => {
    n--
    if (n < 0) n = 6
    el.textContent = n + 's'
  }, 1000)
}
function renderFail() {
  const cardsHTML = failCards
    .map(
      (f, i) =>
        '<div class="card" style="border-color:var(--red);padding:14px" data-fi="' +
        i +
        '"><div class="row"><span class="mono" style="font-weight:800;font-size:15px">' +
        esc(f.placa) +
        '</span><span class="pill p-red">Falha</span></div><div class="caption mono mt8">' +
        esc(f.os) +
        '</div><div class="caption mt8">' +
        f.att +
        ' tentativas • ' +
        esc(f.mb) +
        ' MB em disco</div><div class="caption mt8" style="color:var(--red)">' +
        esc(f.err) +
        '</div><div class="grid2 mt12"><button class="btn btn-primary btn-sm" data-retry="' +
        i +
        '" style="height:42px;width:100%">Tentar de novo</button><button class="btn btn-ghost btn-sm" data-disc="' +
        i +
        '" style="height:42px;width:100%">Descartar</button></div></div>',
    )
    .join('')
  $('#fail-list').innerHTML = cardsHTML
  $('#fail-empty').style.display = failCards.length ? 'none' : 'block'
  $('#disk-val').textContent = diskMb.toFixed(1).replace('.', ',') + ' MB'
  $('#disk-sub').textContent = diskCount + ' checklists em disco'
  $('#disk-bar').style.width = Math.min(100, (diskMb / 30) * 100) + '%'
  $$('[data-retry]').forEach((b) =>
    b.addEventListener('click', () => {
      const i = +b.dataset.retry
      const f = failCards[i]
      failCards.splice(i, 1)
      diskCount--
      diskMb = Math.max(0, diskMb - parseFloat(f.mb.replace(',', '.')))
      toast(f.placa + ' reenfileirado', 'ok')
      renderFail()
    }),
  )
  $$('[data-disc]').forEach((b) =>
    b.addEventListener('click', () => {
      discardIdx = +b.dataset.disc
      openDiscard()
    }),
  )
}
let discardIdx = null
function buildDiscardRecord(f) {
  return {
    id: 'dsc_' + f.placa.toLowerCase() + '_' + String(Date.now()).slice(-4),
    schema: 'fc-discard-v2',
    checklistId: f.checklist,
    placa: f.placa,
    osNumber: f.os,
    slots: f.slots,
    slotCount: f.slotCount,
    bytes: Math.round(parseFloat(String(f.mb).replace(',', '.')) * 1048576),
    bytesHuman: f.mb + ' MB',
    photoHashes: f.photoHashes,
    hashesComplete: f.hashesComplete,
    attempts: f.att,
    lastError: f.err,
    discardedBy: sessao ? sessao.u : '—',
    reason: 'manual_discard_after_max_retries',
    purgeStatus: 'pending',
    syncStatus: 'pending',
  }
}
function openDiscard() {
  const f = failCards[discardIdx]
  const txt = $('#disc-text'),
    blk = $('#disc-block'),
    why = $('#disc-block-why'),
    jn = $('#disc-json'),
    conf = $('#disc-confirm')
  if (!f) return
  const rec = buildDiscardRecord(f)
  if (txt) {
    txt.textContent =
      'As ' +
      f.slotCount +
      ' fotos de ' +
      f.placa +
      ' serão apagadas do aparelho (' +
      f.mb +
      ' MB). ' +
      'O checklist e a OS não existirão em nenhum servidor. O gestor não terá registro.'
  }
  if (jn) jn.textContent = JSON.stringify(rec, null, 2)
  const pode = !!f.hashesComplete
  if (blk) {
    blk.style.display = pode ? 'none' : 'block'
    if (why) {
      why.textContent =
        'Este checklist tem ' +
        f.photoHashes +
        ' hashes para ' +
        f.slotCount +
        ' slots. Sem hash de todos, apagar torna impossível provar o que existia aqui. ' +
        'Resolva o hashing pendente antes de descartar.'
    }
  }
  if (conf) {
    conf.disabled = !pode
    conf.style.opacity = pode ? '1' : '.45'
  }
  $('#ov-discard').classList.add('open')
  $('#sheet-discard').classList.add('open')
  $('#discard-steps').style.display = 'none'
  $('#discard-btns').style.display = 'grid'
}
function closeDiscard() {
  $('#ov-discard').classList.remove('open')
  $('#sheet-discard').classList.remove('open')
}
$('#ov-discard').addEventListener('click', closeDiscard)
$('#disc-cancel').addEventListener('click', closeDiscard)
$('#disc-confirm').addEventListener('click', () => {
  const stepsBox = $('#discard-steps')
  $('#discard-btns').style.display = 'none'
  stepsBox.style.display = 'block'
  const labels = [
    'medindo bytes em disco',
    'gravando ledger',
    'verificando read-back',
    'purgando arquivos',
  ]
  stepsBox.innerHTML = labels
    .map((l) => '<div class="st"><span class="ic"></span><span>' + l + '</span></div>')
    .join('')
  const rows = Array.from(stepsBox.querySelectorAll('.st'))
  let k = 0
  const tick = () => {
    if (k > 0) {
      rows[k - 1].classList.remove('run')
      rows[k - 1].classList.add('done')
    }
    if (k < rows.length) {
      rows[k].classList.add('run')
      k++
      setTimeout(tick, 500)
    } else {
      setTimeout(() => {
        const f = failCards[discardIdx]
        if (f) {
          failCards.splice(discardIdx, 1)
          diskCount--
          diskMb = Math.max(0, diskMb - parseFloat(f.mb.replace(',', '.')))
        }
        closeDiscard()
        renderFail()
        $('#ledger-foot').style.display = 'block'
        $('#ledger-foot').textContent =
          '1 registro de descarte gravado no ledger local • sync pendente'
        toast('Evidência descartada', 'ok')
      }, 400)
    }
  }
  tick()
})

function setAdminTab(t) {
  $('#tab-veh').classList.toggle('on', t === 'veh')
  $('#tab-mot').classList.toggle('on', t === 'mot')
  $('#adm-veh').style.display = t === 'veh' ? 'block' : 'none'
  $('#adm-mot').style.display = t === 'mot' ? 'block' : 'none'
  $('#tab-veh').textContent = 'Veículos ' + vehicles.length
  $('#tab-mot').textContent = 'Motoristas ' + motoristas.length
  renderAdmin()
}
$('#btn-ajustar').addEventListener('click', () => toast('Valores ajustados para revisão', 'ok'))

const GX_FLEET = [
  ['Bio 01', 'CPG3164', 'Caminhão Truck', '2018', 6, 'ok'],
  ['Bio 02', 'JKP0D97', 'Ônibus', '2019', 6, 'ok'],
  ['Bio 03', 'JKP2D47', 'Ônibus', '2019', 6, 'ok'],
  ['Bio 04', 'LLQ6J63', 'Caminhão Truck', '2017', 6, 'man'],
  ['Bio 05', 'GWH2F09', 'Caminhão Truck', '2020', 6, 'ok'],
  ['Bio 06', 'OGI9E88', 'Ônibus', '2020', 6, 'ok'],
  ['Bio 07', 'RBQ8C44', 'Van', '2021', 4, 'ok'],
  ['Bio 08', 'RCL2B39', 'Van', '2021', 4, 'ok'],
  ['Bio 09', 'SCY1J57', 'Carro Leve', '2022', 4, 'ok'],
  ['Bio 10', 'TFU3C83', 'Carro Leve', '2022', 4, 'ok'],
  ['Bio 11', 'JIG7J68', 'Carro Leve', '2021', 4, 'ok'],
  ['Bio 12', 'PBK7F20', 'Van', '2020', 4, 'man'],
  ['Bio 13', 'SCI0J79', 'Toco', '2018', 6, 'ok'],
  ['Bio 14', 'SCO8D79', 'Toco', '2018', 6, 'ok'],
  ['Bio 15', 'SCT7B41', 'Ônibus', '2022', 6, 'ok'],
  ['Bio 16', 'SDA4H88', 'Van', '2022', 4, 'ok'],
  ['Bio 17', 'SDA5I18', 'Van', '2022', 4, 'ok'],
  ['Bio 18', 'SDD1J28', 'Carro Leve', '2023', 4, 'ok'],
  ['Bio 19', 'SDM9J79', '3/4', '2019', 6, 'ok'],
  ['Bio 20', 'TBF5I00', 'Caminhão Truck', '2021', 6, 'ok'],
  ['Bio 21', 'TGG7F37', 'Ônibus', '2023', 6, 'ok'],
  ['Bio 22', 'SDA4G78', 'Van', '2023', 4, 'ok'],
]
const GX_CATS = ['Caminhão Truck', 'Ônibus', 'Van', 'Carro Leve', 'Toco', '3/4']
let gxState = { view: 'dash', filter: 'todos', sel: {} }
const gxB = (s) =>
  '<span class="gx-pill" style="background:' + s.bg + ';color:' + s.c + '">' + s.t + '</span>'
const gxStOk = () => gxB({ bg: 'rgba(46,204,113,.14)', c: 'var(--green)', t: 'LIBERADO' })
const gxStMan = () => gxB({ bg: 'rgba(255,180,0,.14)', c: 'var(--amber)', t: 'MANUTENÇÃO' })
const gxAv = (t) => '<div class="gx-av2">' + t + '</div>'

function gxGo(v) {
  gxState.view = v
  $$('#gx-nav .gx-item').forEach((b) => b.classList.toggle('on', b.dataset.gx === v))
  const T = {
    dash: ['Dashboard', 'Visão geral da frota e motoristas'],
    frota: ['Frota', 'Todos os veículos cadastrados'],
    mot: ['Motoristas', 'Acessos e atividade da equipe'],
    rotas: ['Rotas', 'Rotas planejadas do dia'],
    manut: ['Manutenção', 'Fila de revisões por urgência'],
    rel: ['Relatórios', 'Exportações e resumo da semana'],
    aprov: [
      'Aprovações de bloqueio',
      'Contas com evidência de ataque distribuído · decisão humana obrigatória',
    ],
    desg: [
      'Relatório de Desgaste por Eixo',
      'Auditoria técnica · sulco, pressão e divergência entre gêmeos',
    ],
    rea: ['Reativar conta', 'Reversão de suspensão com registro auditável'],
    cfg: ['Configurações', 'Dados do sistema e segurança'],
    'novo-veh': ['Novo veículo', 'Cadastro de veículo da frota'],
    'novo-mot': ['Novo motorista', 'Cadastro de acesso ao app'],
  }
  $('#gx-title').textContent = T[v][0]
  $('#gx-sub').textContent = T[v][1]
  const body = $('#gx-body')
  body.scrollTop = 0
  const R = {
    dash: gxDash,
    frota: gxFrota,
    mot: gxMot,
    rotas: gxRotas,
    manut: gxManut,
    rel: gxRel,
    aprov: gxAprov,
    desg: gxDesg,
    rea: gxRea,
    cfg: gxCfg,
    'novo-veh': gxNovoVeh,
    'novo-mot': gxNovoMot,
  }
  body.innerHTML = R[v]()
  gxBind()
  if (v === 'manut') gxRenderSel()
  if (v === 'desg') gxDesgInit()
  if (v === 'rea') reaBind()
}
let reaState = 'susp'
let reaMotivo = ''
let reaCheck = false
let reaToggle = true
function reaDemo() {
  return (
    '<div class="rx-demo"><span>DEMONSTRAR ESTADO</span>' +
    '<button class="' +
    (reaState === 'susp' ? 'on' : '') +
    '" data-rea="susp">Rafael Moura suspenso</button>' +
    '<button class="' +
    (reaState === 'ja' ? 'on' : '') +
    '" data-rea="ja">já reativada</button>' +
    '<button class="' +
    (reaState === 'ativa' ? 'on' : '') +
    '" data-rea="ativa">conta ativa</button>' +
    '<button class="' +
    (reaState === 'ok' ? 'on' : '') +
    '" data-rea="ok">sucesso</button></div>'
  )
}
function reaHead() {
  return '<div class="rx-ctx">A reativação não apaga o histórico. O ataque que motivou a suspensão continua registrado e a conta volta a ser monitorada.</div>'
}
function reaDriver() {
  return (
    '<div class="rx-card"><div style="display:flex;gap:12px;align-items:center"><div class="rx-av">RM</div><div style="min-width:0"><div class="rx-name">Rafael Moura</div><div class="rx-login">rafael.moura</div></div></div>' +
    '<div class="rx-chips"><span class="rx-chip" style="background:rgba(220,38,38,.16);color:#dc2626">SUSPENSO</span><span class="rx-chip" style="background:rgba(143,166,201,.14);color:#8FA6C9">Categoria B</span><span class="rx-chip" style="background:rgba(143,166,201,.14);color:#8FA6C9">3 anos de casa</span></div>' +
    '<div class="rx-hr"></div><div class="rx-lbl">MOTIVO DA SUSPENSÃO</div>' +
    '<div class="rx-mot">Escalada automática em 09/11 às 04:12 — 63 falhas de 19 origens distintas em 60 minutos. Reincidência após bloqueio aprovado em 07/11.</div>' +
    '<div class="rx-meta">v2 · ETag 2 · decidido_por: sistema (sem autor humano)</div></div>'
  )
}
