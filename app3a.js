function gxRenderFrotaList() {
  const list = $('#gx-flist')
  if (!list) return
  const rows = gxFleetRows()
  list.innerHTML =
    rows.map(gxFrotaCard).join('') || '<div class="empty-line">Nenhum veículo neste filtro.</div>'
  const c = $('#gx-fcount')
  if (c) c.textContent = rows.length + ' de 22 veículos · ordenado por placar'
}
function gxFrota() {
  const f = gxState.filter || 'todos'
  const chip = (k, l) =>
    '<button class="' + (f === k ? 'on' : '') + '" data-gxfilter="' + k + '">' + l + '</button>'
  let chips =
    chip('todos', 'TODOS 22') +
    chip('liberados', 'LIBERADOS 20') +
    chip('manut', 'MANUTENÇÃO 2') +
    chip('6p', '6 PNEUS 12') +
    chip('4p', '4 PNEUS 10')
  GX_CATS.forEach((c) => (chips += chip(c, c.toUpperCase())))
  return (
    '<div class="gx-chips">' +
    chips +
    '</div>' +
    '<input class="gx-inp mono" id="gx-q" placeholder="Buscar placa ou categoria" style="margin-bottom:10px" value="' +
    esc(gxState.q || '') +
    '">' +
    '<div id="gx-flist"></div>' +
    '<div class="gx-fixed"><span id="gx-fcount" style="font-size:10px;color:var(--muted)">22 de 22 veículos · ordenado por placar</span></div>'
  )
}
function gxMot() {
  const card = (i, n, u, st, c, acc, d) =>
    '<div class="gx-card" style="display:flex;gap:10px;align-items:center">' +
    gxAv(i) +
    '<div style="flex:1;min-width:0"><div style="font-size:12px;font-weight:700">' +
    n +
    '</div><div class="mono" style="font-size:10px;color:var(--muted)">' +
    u +
    '</div><div style="font-size:9px;color:var(--muted);margin-top:3px">último acesso: ' +
    acc +
    ' · ' +
    d +
    ' descartes/24h</div></div><span class="gx-pill" style="background:' +
    (c === 'green' ? 'rgba(46,204,113,.14)' : 'rgba(143,166,201,.14)') +
    ';color:' +
    (c === 'green' ? 'var(--green)' : 'var(--muted)') +
    '">' +
    st +
    '</span></div>'
  return (
    card('CS', 'Carlos Silva', 'username: carlos.silva', '● online', 'green', '5m atrás', 0) +
    card('AP', 'Ana Pereira', 'username: ana.pereira', '● online', 'green', '32m atrás', 1) +
    card('RM', 'Rafael Moura', 'username: rafael.moura', '○ offline', 'grey', '1h 12m atrás', 0) +
    '<div class="gx-foot2">3 de 3 motoristas</div>' +
    '<div class="gx-card" style="border-color:var(--amber)"><div class="gx-lbl" style="color:var(--amber)">SENHAS INDIVIDUAIS</div><p style="font-size:11px;color:#fff;margin:6px 0">Cada motorista tem senha única gerada no provisionamento. Senha compartilhada anula a rastreabilidade.</p><div class="mono" style="font-size:10px;color:var(--muted)">exibida uma única vez</div></div>'
  )
}
function gxRotas() {
  const r = (n, p, m, k) =>
    '<div class="gx-card" style="display:flex;justify-content:space-between;gap:8px;align-items:center"><div><div style="font-weight:800;font-size:12px">' +
    n +
    '</div><div class="mono" style="font-size:10px;color:var(--muted);margin-top:3px">' +
    p +
    ' · ' +
    m +
    '</div></div><span class="mono" style="color:var(--accent);font-weight:700">' +
    k +
    '</span></div>'
  return (
    r('Rota Norte', 'CPG3164', 'carlos.silva', '142 km') +
    r('Rota Sul', 'JKP0D97', 'ana.pereira', '98 km') +
    r('Rota Centro', 'RBQ8C44', 'rafael.moura', '51 km') +
    r('Rota Leste', 'SCI0J79', 'sem motorista', '76 km') +
    '<div class="gx-foot2">4 rotas ativas · 367 km planejados</div>'
  )
}
const GX_MAINT = [
  [
    'vencida',
    'Bio 04 · LLQ6J63 · Caminhão Truck · vencida em 5.000 km',
    'VENCIDAS',
    'var(--red)',
    'm1',
  ],
  ['critica', 'Bio 12 · PBK7F20 · Van · faltam 1.000 km', 'CRÍTICAS', 'var(--amber)', 'm2'],
  ['proxima', 'Bio 16 · SDA4H88 · Van · faltam 8.000 km', 'PRÓXIMAS', 'var(--cyan)', 'm3'],
  [
    'desc',
    'Bio 01 · CPG3164 · Caminhão Truck · sem revisão cadastrada',
    'DESCONHECIDAS',
    'var(--muted)',
    'm4',
  ],
]
function gxSelCount() {
  return Object.values(gxState.sel || {}).filter(Boolean).length
}
function gxManut() {
  let html =
    '<button class="gx-cut gx-cut-or" id="gx-vdesg" style="width:100%;margin-bottom:10px">VER RELATÓRIO DE DESGASTE</button><div id="gx-mlist">'
  ;['VENCIDAS', 'CRÍTICAS', 'PRÓXIMAS', 'DESCONHECIDAS'].forEach((g, gi) => {
    const it = GX_MAINT[gi]
    html += '<div class="gx-lbl" style="color:' + it[3] + ';margin:10px 0 4px">' + g + ' · 1</div>'
    html +=
      '<div class="gx-row" data-mchk="' +
      it[4] +
      '"><span class="gx-chk ' +
      (gxState.sel[it[4]] ? 'on' : '') +
      '">✓</span><span style="font-size:11px;flex:1">' +
      it[1] +
      '</span></div>'
  })
  html += '</div>'
  const n = gxSelCount()
  return (
    html +
    '<div class="gx-fixed"><span style="font-size:10px;color:var(--muted)" id="gx-selc">' +
    n +
    ' selecionados</span><button class="gx-btn" id="gx-agendar" style="--c:var(--accent);opacity:' +
    (n ? 1 : 0.45) +
    '" ' +
    (n ? '' : 'disabled') +
    '>AGENDAR ' +
    n +
    ' REVISÕES</button></div>'
  )
}
function gxRenderSel() {}
function gxDesgBar(v, max, h, color) {
  return '<rect x="0" y="0" width="0" height="0"/>'
}
function gxDesgChartPos() {
  const vals = [
    ['P01', 6.8],
    ['P02', 7.1],
    ['P03', 3.8],
    ['P04', 7.0],
    ['P05', 5.9],
    ['P06', 6.9],
  ]
  const W = 320,
    H = 190,
    pl = 30,
    pr = 10,
    pt = 20,
    pb = 28,
    ch = H - pt - pb,
    max = 8
  const y = (v) => pt + ch - (v / max) * ch
  let s =
    '<svg class="gx-svg" viewBox="0 0 ' +
    W +
    ' ' +
    H +
    '" role="img" aria-label="Sulco por posição em milímetros">'
  ;[0, 2, 4, 6, 8].forEach((t) => {
    s +=
      '<line x1="' +
      pl +
      '" x2="' +
      (W - pr) +
      '" y1="' +
      y(t) +
      '" y2="' +
      y(t) +
      '" stroke="#2a3a52" stroke-width="1"/><text x="' +
      (pl - 5) +
      '" y="' +
      (y(t) + 3) +
      '" fill="#8FA6C9" font-size="9" text-anchor="end">' +
      t +
      '</text>'
  })
  const bw = (W - pl - pr) / vals.length
  vals.forEach((d, i) => {
    const x = pl + i * bw + bw * 0.18,
      w = bw * 0.64,
      hh = (d[1] / max) * ch,
      yy = y(d[1])
    const col = d[0] === 'P03' ? '#f59e0b' : '#38bdf8'
    s +=
      '<rect x="' +
      x +
      '" y="' +
      yy +
      '" width="' +
      w +
      '" height="' +
      hh +
      '" rx="4" fill="' +
      col +
      '"/>'
    s +=
      '<text x="' +
      (x + w / 2) +
      '" y="' +
      (yy - 5) +
      '" fill="#fff" font-size="10" font-weight="700" text-anchor="middle">' +
      d[1].toFixed(1).replace('.', ',') +
      '</text>'
    s +=
      '<text x="' +
      (x + w / 2) +
      '" y="' +
      (H - 10) +
      '" fill="#cfe0f5" font-size="10" text-anchor="middle">' +
      d[0] +
      '</text>'
  })
  const l3 = y(3.0),
    l16 = y(1.6)
  s +=
    '<line x1="' +
    pl +
    '" x2="' +
    (W - pr) +
    '" y1="' +
    l3 +
    '" y2="' +
    l3 +
    '" stroke="#22c55e" stroke-width="1.5" stroke-dasharray="5 4"/>'
  s +=
    '<text x="' +
    (W - pr) +
    '" y="' +
    (l3 - 4) +
    '" fill="#22c55e" font-size="9" font-weight="700" text-anchor="end">3,0 atenção</text>'
  s +=
    '<line x1="' +
    pl +
    '" x2="' +
    (W - pr) +
    '" y1="' +
    l16 +
    '" y2="' +
    l16 +
    '" stroke="#dc2626" stroke-width="1.5" stroke-dasharray="5 4"/>'
  s +=
    '<text x="' +
    (W - pr) +
    '" y="' +
    (l16 - 4) +
    '" fill="#dc2626" font-size="9" font-weight="700" text-anchor="end">1,6 crítico</text>'
  s += '</svg>'
  return s
}
function gxDesgChartGem() {
  const W = 320,
    pl = 118,
    pr = 14,
    max = 8,
    rowH = 44,
    pt = 24
  const xs = (v) => pl + (v / max) * (W - pl - pr)
  const rows = [
    ['Par esquerdo · P03 vs P04 — 3,2 mm', 3.2, '#dc2626'],
    ['Par direito · P05 vs P06 — 1,0 mm', 1.0, '#22c55e'],
  ]
  const H = pt + rows.length * rowH + 18
  let s =
    '<svg class="gx-svg" viewBox="0 0 ' +
    W +
    ' ' +
    H +
    '" role="img" aria-label="Divergência entre gêmeos">'
  s +=
    '<line x1="' +
    xs(3.0) +
    '" x2="' +
    xs(3.0) +
    '" y1="' +
    (pt - 6) +
    '" y2="' +
    (H - 14) +
    '" stroke="#dc2626" stroke-width="1.5" stroke-dasharray="5 4"/>'
  s +=
    '<text x="' +
    xs(3.0) +
    '" y="10" fill="#dc2626" font-size="9" font-weight="700" text-anchor="middle">limite 3,0</text>'
  rows.forEach((r, i) => {
    const y = pt + i * rowH
    s +=
      '<text x="' +
      (pl - 6) +
      '" y="' +
      (y + 14) +
      '" fill="#cfe0f5" font-size="9" text-anchor="end">' +
      r[0].split(' — ')[0] +
      '</text>'
    s +=
      '<rect x="' +
      pl +
      '" y="' +
      (y + 2) +
      '" width="' +
      (xs(r[1]) - pl) +
      '" height="16" rx="4" fill="' +
      r[2] +
      '"/>'
    s +=
      '<text x="' +
      (xs(r[1]) + 5) +
      '" y="' +
      (y + 14) +
      '" fill="#fff" font-size="10" font-weight="700">' +
      r[1].toFixed(1).replace('.', ',') +
      ' mm</text>'
  })
  s +=
    '<text x="' +
    pl +
    '" y="' +
    (H - 2) +
    '" fill="#8FA6C9" font-size="9">0 mm</text><text x="' +
    (W - pr) +
    '" y="' +
    (H - 2) +
    '" fill="#8FA6C9" font-size="9" text-anchor="end">8 mm</text>'
  s += '</svg>'
  return s
}
function gxDesg() {
  return (
    '<div class="gx-desg">' +
    '<div class="gx-desg-banner">FROTA EM 22 VEÍCULOS · Para 24, faltam 2 placas reais. Os guards leem shared/fleet-manifest.json — o total é derivado, não declarado.</div>' +
    '<div class="gx-desg-scroll" id="gx-desg-scroll">' +
    '<div class="gx-desg-head"><div><h3>Relatório de desgaste por eixo</h3><p>Auditoria técnica · sulco, pressão e divergência entre gêmeos</p></div>' +
    '<div style="display:flex;gap:6px"><button class="gx-cut gx-cut-or" data-dexp="pdf">EXPORTAR PDF</button><button class="gx-cut gx-cut-cy" data-dexp="csv">EXPORTAR CSV</button></div></div>' +
    '<div class="gx-filters"><select class="gx-pillsel" aria-label="Placa">' +
    GX_FLEET.map(
      (v, i) => '<option' + (i === 0 ? ' selected' : '') + '>' + v[1] + '</option>',
    ).join('') +
    '</select>' +
    '<button class="gx-pillbtn">7 dias</button><button class="gx-pillbtn on">30 dias</button><button class="gx-pillbtn">90 dias</button><span class="gx-seal">COBERTURA 100%</span></div>' +
    '<div class="gx-kpi4">' +
    '<div class="gx-card"><div class="gx-lbl">Eixos avaliados</div><div class="gx-val">2</div><div class="gx-ctx">dianteiro e traseiro</div></div>' +
    '<div class="gx-card"><div class="gx-lbl">Eixos críticos</div><div class="gx-val" style="color:#22c55e">0</div><div class="gx-ctx">nenhum no limite legal</div></div>' +
    '<div class="gx-card"><div class="gx-lbl">Pares violados</div><div class="gx-val" style="color:#dc2626">1</div><div class="gx-ctx">acima de 3,0 mm</div></div>' +
    '<div class="gx-card"><div class="gx-lbl">Sulco mínimo</div><div class="gx-val" style="color:#f59e0b">3,8</div><div class="gx-ctx">P03 · traseiro interno esquerdo</div></div>' +
    '</div>' +
    '<div class="gx-dcard"><h4>Sulco por posição — CPG3164</h4><div class="sub2">Limite de atenção 3,0 mm · crítico 1,6 mm</div>' +
    gxDesgChartPos() +
    '<div class="caption" style="font-size:9px;color:#8FA6C9;margin-top:4px">P01/P02 dianteiro simples · P03–P06 traseiro em pares gêmeos</div></div>' +
    '<div class="gx-dcard"><h4>Divergência entre gêmeos</h4><div class="sub2">Diferença de sulco dentro do par · limite 3,0 mm</div>' +
    gxDesgChartGem() +
    '</div>' +
    '<div class="gx-dcard"><h4>Médias por eixo</h4><div class="sub2">Comparativo entre eixos</div><div class="gx-mean">' +
    '<div><div class="lbl">Eixo dianteiro</div><div class="val">6,95 mm</div><div class="sb">2 pneus · pressão média 109 PSI</div><span class="gx-chip2" style="background:rgba(34,197,94,.16);color:#22c55e">OK</span></div>' +
    '<div><div class="lbl">Eixo traseiro</div><div class="val">5,90 mm</div><div class="sb">4 pneus · pressão média 99,5 PSI</div><span class="gx-chip2" style="background:rgba(34,197,94,.16);color:#22c55e">OK</span></div>' +
    '<div><div class="lbl">Entre eixos</div><div class="val">1,05 mm</div><div class="sb">direcional vs tração — esperado</div><span class="gx-chip2" style="background:rgba(56,189,248,.16);color:#38bdf8">NORMAL</span></div>' +
    '</div></div>' +
    '<div class="gx-diag"><h4>DIVERGÊNCIA DE 3,2 MM NO PAR ESQUERDO</h4>' +
    '<p>O pneu interno P03 está com 3,8 mm e o externo P04 com 7,0 mm. Com circunferências diferentes, o interno de menor raio arrasta sob carga, gera calor e desgasta acelerado. Não é desgaste normal de uso — é assinatura de montagem sem aferição, pressão desbalanceada no par ou geometria do lado esquerdo.</p>' +
    '<div class="ac">AÇÃO RECOMENDADA</div><ul><li>Aferir circunferência do par com fita perimétrica</li><li>Retirar o interno para recapagem ou equalizar o par completo</li><li>Não liberar o veículo com divergência acima de 3,0 mm</li></ul>' +
    '<button class="gx-cut gx-cut-or" data-dagend style="margin-top:10px">AGENDAR NO PAINEL DE MANUTENÇÃO</button></div>' +
    '<div class="gx-dcard"><h4>Taxa de desgaste e projeção</h4><div class="sub2">Posição · mm por 1.000 km · km até o limite crítico</div>' +
    '<table class="gx-tbl2"><thead><tr><th>Posição</th><th>mm por 1.000 km</th><th>KM até o limite crítico</th></tr></thead><tbody>' +
    '<tr><td>P01</td><td>0,42</td><td>12.380 km</td></tr>' +
    '<tr class="warn"><td>P03 <span class="gx-chip2" style="background:rgba(245,158,11,.18);color:#f59e0b">PROGRAMAR</span></td><td>1,15</td><td>1.913 km</td></tr>' +
    '<tr><td>P05</td><td>0,51</td><td>8.431 km</td></tr>' +
    '</tbody></table>' +
    '<div class="caption" style="font-size:9px;color:#8FA6C9;margin-top:8px">Projeção linear a partir de duas medições com KM registrado. P03 cruza o limite legal em menos de 2.000 km.</div></div>' +
    '</div>' +
    '<div class="gx-desg-foot"><small>Emitido por Admin · 11/11/2026 · hash 7f3a9c…</small><div class="btns"><button class="gx-cut gx-cut-or" data-dexp="pdf">EXPORTAR PDF</button><button class="gx-cut gx-cut-cy" data-dexp="csv">EXPORTAR CSV</button></div></div>' +
    '<div class="gx-desg-toast" id="gx-desg-toast"></div>' +
    '</div>'
  )
}
function gxDesgToast(msg) {
  const t = $('#gx-desg-toast')
  if (!t) return
  t.textContent = msg
  t.classList.add('show')
  clearTimeout(gxDesgToast._t)
  gxDesgToast._t = setTimeout(() => t.classList.remove('show'), 2400)
}
function gxDesgInit() {
  $$('[data-dexp]').forEach((b) =>
    b.addEventListener('click', () => {
      gxDesgToast(
        b.dataset.dexp === 'pdf'
          ? 'PDF gerado · sha256 7f3a… · 2 páginas · cobertura completa'
          : 'CSV gerado · 22 linhas · separador ;',
      )
    }),
  )
  const ag = $('[data-dagend]')
  if (ag)
    ag.addEventListener('click', () => {
      gxGo('manut')
      toast('Divergência P03 agendada no painel de manutenção', 'ok')
    })
  $$('#gx-desg-scroll .gx-pillbtn').forEach((b) =>
    b.addEventListener('click', () => {
      $$('#gx-desg-scroll .gx-pillbtn').forEach((x) => x.classList.toggle('on', x === b))
    }),
  )
}
