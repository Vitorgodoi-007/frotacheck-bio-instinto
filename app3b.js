function gxRel() {
  const r = (i, t, d) =>
    '<div class="gx-card"><div style="font-size:18px;color:var(--cyan)">' +
    i +
    '</div><div style="font-weight:700;font-size:12px;margin-top:6px">' +
    t +
    '</div><div style="font-size:10px;color:var(--muted);margin-top:4px">' +
    d +
    '</div></div>'
  return (
    '<div class="gx-rep">' +
    r('▥', 'Checklists por período', 'Exporta todos os checklists em Excel') +
    r('✳', 'Qualidade de prova (declaration_only)', 'Mede checklists sem evidência completa') +
    r('⚙', 'Manutenção preventiva', 'Revisões vencidas e próximas') +
    r('◉', 'Descartes e trilha de auditoria', 'Registros de descarte do ledger') +
    '</div>' +
    '<div class="gx-card" style="margin-top:4px"><div class="gx-lbl">Resumo de 7 dias</div><div style="font-size:11px;margin-top:8px;line-height:1.8">112 pneus monitorados · 0 declaration_only · 0 checklists abandonados · 2 veículos em manutenção</div></div>'
  )
}
let APV = [
  {
    id: 'carlos',
    nome: 'Carlos Silva',
    login: 'carlos.silva',
    tipo: 'alta',
    conf: '0.87',
    orig: 14,
    fal: 42,
    cob: '100%',
    ver: 3,
    hrs: '23h 41min',
    state: 'pend',
  },
  {
    id: 'ana',
    nome: 'Ana Pereira',
    login: 'ana.pereira',
    tipo: 'espera',
    conf: '0.72',
    orig: 11,
    fal: 28,
    cob: '73%',
    ver: 1,
    hrs: '11h 08min',
    state: 'pend',
  },
  {
    id: 'rafael',
    nome: 'Rafael Moura',
    login: 'rafael.moura',
    tipo: 'reinc',
    conf: '0.91',
    orig: 19,
    fal: 63,
    cob: '88%',
    ver: 2,
    state: 'susp',
  },
  {
    id: 'joao',
    nome: 'João Santos',
    login: 'joao.santos',
    tipo: 'exp',
    conf: '0.54',
    orig: 9,
    fal: 14,
    cob: '61%',
    ver: 1,
    state: 'exp',
  },
]
let apvConflict = true
function apvCount() {
  return APV.filter((a) => a.state === 'pend').length
}
function apvMetrics(a) {
  return (
    '<div class="apv-metrics"><div><div class="lbl">Confiança</div><div class="val" style="color:' +
    (parseFloat(a.conf) >= 0.8 ? '#22c55e' : '#fff') +
    '">' +
    a.conf +
    '</div></div><div><div class="lbl">Origens</div><div class="val">' +
    a.orig +
    '</div></div><div><div class="lbl">Falhas</div><div class="val">' +
    a.fal +
    '</div></div><div><div class="lbl">Cobertura</div><div class="val" style="color:#38bdf8">' +
    a.cob +
    '</div></div></div>'
  )
}
function apvCard(a) {
  const btnsDecide =
    '<div class="apv-btns"><button class="apv-btn or" data-apv-ap="' +
    a.id +
    '">APROVAR BLOQUEIO</button><button class="apv-btn" data-apv-rej="' +
    a.id +
    '">REJEITAR</button></div>' +
    '<div class="apv-reject" id="apv-rej-' +
    a.id +
    '"><textarea id="apv-txt-' +
    a.id +
    '" placeholder="Justificativa (mínimo 10 caracteres)"></textarea><div style="margin-top:6px"><button class="apv-btn red" id="apv-conf-' +
    a.id +
    '" data-apv-confirm="' +
    a.id +
    '" disabled>CONFIRMAR REJEIÇÃO</button></div></div>'
  const head = (badge, timer) =>
    '<div class="apv-top"><span class="apv-name">' +
    esc(a.nome) +
    '</span><span class="apv-login">' +
    esc(a.login) +
    '</span>' +
    badge +
    timer +
    '</div>'
  if (a.state === 'applied') {
    return (
      '<div class="apv-card applied"><div class="apv-top"><span class="apv-name">' +
      esc(a.nome) +
      '</span><span class="apv-login">' +
      esc(a.login) +
      '</span><span class="apv-chip" style="background:rgba(34,197,94,.14);color:#22c55e;margin-left:auto">por Vitor Godoi · agora</span></div>' +
      '<div class="apv-applied"><b style="color:#22c55e">APLICADO</b> · conta suspensa · reset de senha emitido · 3 IPs bloqueados por 24h</div>' +
      '<div class="apv-ver">v4 · ETag 4</div><div class="apv-btns"><button class="apv-link cy" data-apv-audit="' +
      a.id +
      '">VER REGISTRO DE AUDITORIA</button></div></div>'
    )
  }
  if (a.state === 'rejected') {
    return (
      '<div class="apv-card"><div class="apv-top"><span class="apv-name">' +
      esc(a.nome) +
      '</span><span class="apv-login">' +
      esc(a.login) +
      '</span><span class="apv-chip" style="background:rgba(220,38,38,.14);color:#dc2626;margin-left:auto">REJEITADO</span></div><p style="font-size:11px;color:#8FA6C9;margin:8px 0 0">Rejeição humana registrada. Não será anulada.</p></div>'
    )
  }
  if (a.state === 'exp') {
    return (
      '<div class="apv-card" style="opacity:.92"><div class="apv-top"><span class="apv-name" style="text-decoration:line-through;color:#8FA6C9">' +
      esc(a.nome) +
      '</span><span class="apv-login">' +
      esc(a.login) +
      '</span><span class="apv-chip" style="background:rgba(245,158,11,.14);color:#f59e0b;margin-left:auto;text-decoration:line-through">EXPIRADO</span><span class="apv-chip" style="background:rgba(220,38,38,.14);color:#dc2626">expirado há 4h</span></div>' +
      '<p style="font-size:11px;font-style:italic;color:#8FA6C9;margin:8px 0">A janela de 24h expirou sem decisão. A linha permanece como evidência de que o processo falhou — não da conta.</p>' +
      apvMetrics(a) +
      '<div class="apv-row" style="font-size:11px;color:#fff;margin:6px 0">EXPIRADO SEM DECISÃO · nenhuma ação aplicada <span class="apv-chip" style="background:rgba(143,166,201,.14);color:#8FA6C9">responsável: fila não triada</span></div>' +
      '<div class="apv-btns"><button class="apv-btn cy" data-apv-reopen="' +
      a.id +
      '">REABRIR CASO</button><button class="apv-link" data-apv-arch="' +
      a.id +
      '">ARQUIVAR</button></div></div>'
    )
  }
  if (a.state === 'susp') {
    return (
      '<div class="apv-card dashed"><div class="apv-top"><span class="apv-name">' +
      esc(a.nome) +
      '</span><span class="apv-login">' +
      esc(a.login) +
      '</span><span class="apv-chip" style="background:rgba(220,38,38,.14);color:#dc2626;border:1px dashed #dc2626">REINCIDÊNCIA · JÁ BLOQUEADO HÁ 2 DIAS</span></div>' +
      apvMetrics(a) +
      '<div class="apv-ev"><div><span class="ok">✓</span>5 IPs no threat feed</div><div><span class="ok">✓</span>63 falhas acumuladas</div><div><span class="ok">✓</span>19 origens distintas</div><div style="color:#dc2626">✕ Reapareceu 2 dias após bloqueio aprovado por Vitor Godoi</div></div>' +
      '<div class="apv-diag"><h4>RESET DE SENHA NÃO CONTEVE</h4><p>Credencial provavelmente reutilizada em outro serviço ou dispositivo comprometido. Escalada automática aplicada — nenhuma decisão humana necessária.</p></div>' +
      '<div class="apv-row" style="font-size:11px;color:#fff;margin:6px 0">SUSPENSO AUTOMATICAMENTE · agora · sistema (sem autor humano) <span class="apv-chip" style="background:rgba(143,166,201,.14);color:#8FA6C9">role para ver a decisão anterior</span></div>' +
      '<div class="apv-btns"><button class="apv-link or" data-apv-react="' +
      a.id +
      '">REATIVAR CONTA</button><button class="apv-link" data-apv-rev="' +
      a.id +
      '">REVISAR ESCALADA</button></div>' +
      '<div class="apv-ver">v' +
      a.ver +
      ' · ETag ' +
      a.ver +
      '</div></div>'
    )
  }
  const badgeTxt =
    a.tipo === 'alta'
      ? '<span class="apv-chip" style="background:rgba(220,38,38,.16);color:#dc2626">ALTA CONFIANÇA</span>'
      : '<span class="apv-chip" style="background:rgba(56,189,248,.16);color:#38bdf8">EM AGUARDO</span>'
  const timer = '<span class="apv-timer">⏱ ' + a.hrs + '</span>'
  const ev =
    a.tipo === 'alta'
      ? '<div><span class="ok">✓</span>3 IPs de origem constam no threat feed</div><div><span class="ok">✓</span>42 falhas acumuladas na janela de 60 minutos</div><div><span class="ok">✓</span>14 origens distintas tentaram a mesma conta</div>'
      : '<div><span class="ok">✓</span>2 IPs no threat feed</div><div><span class="ok">✓</span>28 falhas em 60 minutos</div><div><span class="ok">✓</span>11 origens distintas</div>'
  const lim =
    a.tipo === 'alta'
      ? 'Bloquear 3 IPs cobre 21% das origens conhecidas · IP compartilhado (CGNAT) atinge usuários não envolvidos'
      : '50 origens não são enumeráveis pelo Set capado — bloquear cobre 22% do total'
  return (
    '<div class="apv-card">' +
    head(badgeTxt, timer) +
    apvMetrics(a) +
    '<div class="apv-ev">' +
    ev +
    '</div><div class="apv-lim">' +
    lim +
    '</div>' +
    '<span class="apv-ver">v' +
    a.ver +
    ' · ETag ' +
    a.ver +
    '</span>' +
    btnsDecide +
    '</div>'
  )
}
function apvConflictCard() {
  if (!apvConflict) return ''
  return (
    '<div class="apv-card dashed" style="border-color:#dc2626"><div class="apv-chip" style="background:rgba(220,38,38,.14);color:#dc2626;display:inline-block">CONFLITO DE VERSÃO · 412</div>' +
    '<p style="font-size:12px;color:#fff;margin:8px 0">Você tentou decidir a aprovação de Ana Pereira com ETag 1, mas Vitor Godoi já decidiu há 3 segundos.</p>' +
    '<div class="mono" style="font-size:10px;color:#8FA6C9">v1 → v2 · decidido por Vitor Godoi · APROVADO</div>' +
    '<div class="apv-btns"><button class="apv-btn cy" id="apv-reload">RECARREGAR ESTA LINHA</button></div>' +
    '<div style="font-size:10px;color:#8FA6C9;margin-top:6px">Sua decisão não foi aplicada. Decisões nunca são sobrescritas.</div></div>'
  )
}
function gxAprov() {
  const pend = apvCount()
  const cards = APV.map(apvCard).join('')
  return (
    '<div class="apv-ctx">Bloqueio automático só ocorre por reincidência após aprovação anterior. Toda suspensão é reversível e registrada com autor e motivo.</div>' +
    '<div class="apv-head"><div style="display:flex;gap:6px;flex-wrap:wrap;margin-left:auto"><span class="apv-chip" style="background:rgba(220,38,38,.16);color:#dc2626" id="apv-pend-chip">' +
    pend +
    ' PENDENTES</span><span class="apv-chip" style="background:rgba(245,158,11,.16);color:#f59e0b">1 EXPIRANDO</span></div></div>' +
    '<div id="apv-list">' +
    cards +
    '</div>' +
    apvConflictCard() +
    '<div class="gx-card" style="margin-top:8px"><div class="gx-lbl">COMO A DECISÃO FUNCIONA</div>' +
    '<div style="font-size:10.5px;color:#cfe0f5;line-height:1.8;margin-top:6px">If-Match obrigatório: sem a versão lida na fila, a API responde 428.<br>Dois gestores simultâneos: o segundo recebe 412 com o estado atual, nunca sobrescreve.<br>Suspensão da conta é primária e não regride se o bloqueio de IP falhar.<br>Escalada automática só ocorre se houve APROVAÇÃO anterior nos últimos 7 dias. Rejeição humana nunca é anulada.</div></div>' +
    '<div class="apv-foot-fixed"><small>' +
    pend +
    ' pendentes · 1 expirando · fila máx. 200</small><button class="apv-btn" id="apv-modo-teste" style="border-color:#38bdf8;color:#38bdf8">MODO TESTE</button></div>'
  )
}
function apvRefresh() {
  const list = $('#apv-list')
  if (list) list.innerHTML = APV.map(apvCard).join('')
  const chip = $('#apv-pend-chip')
  if (chip) chip.textContent = apvCount() + ' PENDENTES'
  const b = $('#gx-aprov-badge')
  if (b) b.textContent = apvCount()
  apvBind()
}
function apvBind() {
  $$('[data-apv-ap]').forEach((b) =>
    b.addEventListener('click', () => {
      const a = APV.find((x) => x.id === b.dataset.apvAp)
      a.state = 'applied'
      a.ver++
      toast('Bloqueio aprovado · ' + a.nome, 'ok')
      apvRefresh()
    }),
  )
  $$('[data-apv-rej]').forEach((b) =>
    b.addEventListener('click', () => {
      const r = $('#apv-rej-' + b.dataset.apvRej)
      r.style.display = 'block'
    }),
  )
  $$('[data-apv-confirm]').forEach((b) =>
    b.addEventListener('click', () => {
      const a = APV.find((x) => x.id === b.dataset.apvConfirm)
      a.state = 'rejected'
      toast('Rejeição registrada', 'ok')
      apvRefresh()
    }),
  )
  $$("textarea[id^='apv-txt-']").forEach((t) => {
    const id = t.id.replace('apv-txt-', '')
    const btn = $('#apv-conf-' + id)
    t.addEventListener('input', () => {
      btn.disabled = t.value.trim().length < 10
    })
  })
  $$('[data-apv-react]').forEach((b) =>
    b.addEventListener('click', () => {
      const a = APV.find((x) => x.id === b.dataset.apvReact)
      a.state = 'pend'
      toast('Conta reativada', 'ok')
      apvRefresh()
    }),
  )
  $$('[data-apv-reopen]').forEach((b) =>
    b.addEventListener('click', () => {
      const a = APV.find((x) => x.id === b.dataset.apvReopen)
      a.state = 'pend'
      a.hrs = '24h 00min'
      toast('Caso reaberto', 'ok')
      apvRefresh()
    }),
  )
  $$('[data-apv-arch]').forEach((b) =>
    b.addEventListener('click', () => {
      const a = APV.find((x) => x.id === b.dataset.apvArch)
      a.state = 'rejected'
      toast('Caso arquivado', 'ok')
      apvRefresh()
    }),
  )
  $$('[data-apv-audit],[data-apv-rev]').forEach((b) =>
    b.addEventListener('click', () => toast('Registro aberto em modo leitura', 'ok')),
  )
  const rl = $('#apv-reload')
  if (rl)
    rl.addEventListener('click', () => {
      apvConflict = false
      toast('Linha recarregada · v2', 'ok')
      apvRefresh()
    })
  $$('[data-apv-react]').forEach((b) => {
    if (!b.dataset.reaBound) {
      b.dataset.reaBound = 1
      b.addEventListener(
        'click',
        (e) => {
          e.stopImmediatePropagation()
          reaState = 'susp'
          reaMotivo = ''
          reaCheck = false
          gxGo('rea')
        },
        true,
      )
    }
  })
  const mt = $('#apv-modo-teste')
  if (mt) mt.addEventListener('click', () => toast('Painel de teste interno', 'ok'))
}
function gxCfg() {
  const b = (t, v, m) =>
    '<div class="gx-card"><div class="gx-lbl">' +
    t +
    '</div><div style="font-size:12px;margin-top:6px' +
    (m ? ';font-family:ui-monospace,Menlo,monospace;font-size:10px' : '') +
    '">' +
    v +
    '</div></div>'
  return (
    b('Conta', 'Admin / Administrator') +
    b('Frota', '22 veículos · 112 pneus · 6 categorias') +
    b(
      'Checklist',
      '13 fotos para 6 pneus · 11 fotos para 4 pneus · derivado de buildSlots(pneus)',
      1,
    ) +
    b('Segurança', 'Senhas scrypt · tokens 15min/30d · log de status ativo') +
    b('APK', 'compileSdk 37 · targetSdk 36 · JDK 17', 1)
  )
}
function gxCatChips(sel) {
  return (
    '<div class="gx-chips">' +
    GX_CATS.map(
      (c) =>
        '<button class="' +
        (sel === c ? 'on' : '') +
        '" data-gxcat="' +
        c +
        '">' +
        c.toUpperCase() +
        '</button>',
    ).join('') +
    '</div>'
  )
}
function gxNovoVeh() {
  const cat = gxState.cat || 'Caminhão Truck'
  const pneus = cat === 'Van' || cat === 'Carro Leve' ? 4 : 6
  return (
    '<div class="gx-card"><div class="gx-lbl">Placar</div><div class="gx-field"><label>Placa</label><input class="gx-inp mono" id="gx-vplaca" placeholder="ABC1D23 ou ABC1234"><div id="gx-vmsg" class="gx-err">informe a placa completa</div></div>' +
    '<div class="gx-field"><label>Categoria</label>' +
    gxCatChips(cat) +
    '</div>' +
    '<div class="gx-field"><label>Ano</label><input class="gx-inp mono" placeholder="2021"></div>' +
    '<div class="gx-field"><label>Odômetro atual (opcional)</label><input class="gx-inp mono" placeholder="150000"></div>' +
    '<div class="gx-card" style="background:#0B1830"><div class="gx-lbl">Derivado da categoria</div><div style="font-size:12px;margin-top:6px">' +
    pneus +
    ' pneus · ' +
    (pneus === 6 ? 13 : 11) +
    ' fotos</div><div class="gx-code">' +
    Array.from({ length: pneus }, (_, i) => 'P-NOVO-P0' + (i + 1)).join(' · ') +
    '</div></div>' +
    '<button class="btn btn-primary" id="gx-save-veh" style="height:44px">CADASTRAR VEÍCULO</button></div>'
  )
}
