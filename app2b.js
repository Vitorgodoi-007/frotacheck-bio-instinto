function reaReverted() {
  return (
    '<div class="rx-sec ok"><h4>O QUE SERÁ REVERTIDO</h4>' +
    '<div class="rx-li ok"><b>✓</b><span class="mono">status do motorista → active</span></div>' +
    '<div class="rx-li ok"><b>✓</b><span class="mono">failed_attempts → 0</span></div>' +
    '<div class="rx-li ok"><b>✓</b><span class="mono">locked_until → NULL</span></div>' +
    '<div class="rx-li ok"><b>✓</b><span class="mono">reset de senha pendente → marcado como atendido</span></div></div>'
  )
}
function reaNotReverted() {
  return (
    '<div class="rx-sec no"><h4>O QUE NÃO SERÁ REVERTIDO</h4>' +
    '<div class="rx-li no"><b>—</b><span>Contador de escaladas na janela de 7 dias — a conta não recupera a cota</span></div>' +
    '<div class="rx-li no"><b>—</b><span>IPs bloqueados na borda — seguem até o TTL de 24h</span></div>' +
    '<div class="rx-li no"><b>—</b><span>Histórico de password_resets e de aprovações — preservado como prova</span></div>' +
    '<div class="rx-li no"><b>—</b><span>Classificação de reincidência — a próxima ocorrência já entra como reincidente</span></div>' +
    '<div class="rx-warn">Reativar não remove o atacante. Se a credencial foi reutilizada em outro serviço, o ataque volta.</div></div>'
  )
}
function reaForm() {
  const ok = reaMotivo.trim().length >= 15 && reaCheck
  return (
    '<div class="rx-field"><label for="rea-motivo">MOTIVO DA REATIVAÇÃO *</label>' +
    '<textarea id="rea-motivo" class="rx-ta" maxlength="500" placeholder="Descreva o que mudou. Mínimo 15 caracteres.">' +
    esc(reaMotivo) +
    '</textarea>' +
    '<div class="rx-count"><span id="rea-count">' +
    reaMotivo.length +
    '</span>/500</div></div>' +
    '<div class="rx-sugg">' +
    '<button type="button" data-rea-sug="Aparelho substituído e senha redefinida">Aparelho substituído e senha redefinida</button>' +
    '<button type="button" data-rea-sug="Falso positivo confirmado com o motorista">Falso positivo confirmado com o motorista</button>' +
    '<button type="button" data-rea-sug="Credencial comprometida foi trocada em outro sistema">Credencial comprometida foi trocada em outro sistema</button></div>' +
    '<div class="rx-amber">A reativação é auditada. Sem o motivo registrado ela não tem valor probatório em contestação de seguro ou trabalhista.</div>' +
    '<div class="rx-toggle"><div><div style="font-size:12px;font-weight:700;color:#fff">Exigir troca de senha no próximo login</div><small>Marca os resets pendentes como atendidos e força nova senha.</small></div>' +
    '<label class="switch"><input type="checkbox" id="rea-toggle" ' +
    (reaToggle ? 'checked' : '') +
    '><span class="switch-slider"></span></label></div>' +
    '<div style="height:1px;background:#2a3a52;margin:12px 0"></div>' +
    '<label class="rx-confirm"><input type="checkbox" id="rea-check" ' +
    (reaCheck ? 'checked' : '') +
    '><span>Confirmo que verifiquei com o motorista que a credencial foi trocada.</span></label>' +
    '<button class="rx-btn-or" id="rea-go" ' +
    (ok ? '' : 'disabled') +
    ' style="margin-top:6px">' +
    (ok ? 'REATIVAR CONTA' : 'PREENCHA O MOTIVO PARA CONTINUAR') +
    '</button>' +
    '<div style="height:8px"></div><button class="rx-btn-gh" id="rea-cancel">CANCELAR</button></div>'
  )
}
function reaFooter() {
  return '<div class="rx-foot-fixed"><small>POST /v1/drivers/{id}/reactivate · If-Match obrigatório</small><button class="rx-link" style="color:#38bdf8;text-decoration:none" data-gxlink="aprov">VER HISTÓRICO DE REATIVAÇÕES</button></div>'
}
function gxRea() {
  let main = ''
  if (reaState === 'susp') {
    main = reaHead() + reaDemo() + reaDriver() + reaReverted() + reaNotReverted() + reaForm()
  } else if (reaState === 'ja') {
    main =
      reaHead() +
      reaDemo() +
      '<div class="rx-409"><h3>409 · JA REATIVADA ANTERIORMENTE</h3><p>Esta suspensão já foi revertida uma vez por Vitor Godoi em 10/11 às 14:22. Reativações repetidas sobre o mesmo evento apagam o rastro de que a conta voltou a ser atacada.</p><div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center"><button class="rx-btn-cy" data-rea-act="ver">VER REATIVAÇÃO ANTERIOR</button><button class="rx-link" data-gxlink="aprov">ABRIR NOVA SUSPENSÃO</button></div></div>'
  } else if (reaState === 'ativa') {
    main =
      reaHead() +
      reaDemo() +
      '<div class="rx-gray"><h3>409 · CONTA JÁ ATIVA</h3><p>Rafael Moura está ativo desde 10/11 às 14:22. Reativação não é operação para garantir estado.</p><div style="font-size:11px;color:#8FA6C9;line-height:1.5">Se a intenção era renovar credencial, use \'Forçar troca de senha\' na ficha do motorista.</div></div>'
  } else {
    main =
      reaHead() +
      reaDemo() +
      '<div class="rx-ok"><h3>CONTA REATIVADA</h3>' +
      '<div class="mono-l">status <span>→</span> active</div>' +
      '<div class="mono-l">failed_attempts <span>→</span> 0</div>' +
      '<div class="mono-l">locked_until <span>→</span> NULL</div>' +
      '<div class="mono-l">reativacao_id <span>→</span> r_8f3a21</div>' +
      '<div style="font-size:11px;color:#8FA6C9;margin-top:10px">por Vitor Godoi · agora · motivo registrado</div>' +
      '<div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:12px"><span class="rx-chip" style="background:rgba(245,158,11,.16);color:#f59e0b">1 IP permanece bloqueado até 22:41</span><span class="rx-chip" style="background:rgba(143,166,201,.14);color:#8FA6C9">contador de escaladas: 1 de 1 usado</span></div>' +
      '<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:14px"><button class="rx-btn-cy" data-gxlink="mot">VER FICHA DO MOTORISTA</button><button class="rx-btn-gh2" data-rea-act="outra">REATIVAR OUTRA CONTA</button></div></div>'
  }
  return (
    '<div class="gx-desg" style="display:flex;flex-direction:column;height:100%">' +
    '<div style="flex:1;min-height:0;overflow-y:auto;padding-right:4px" id="rea-scroll">' +
    main +
    '</div>' +
    reaFooter() +
    '</div>'
  )
}
function reaBind() {
  $$('[data-rea]').forEach((b) =>
    b.addEventListener('click', () => {
      reaState = b.dataset.rea
      gxGo('rea')
    }),
  )
  $$('[data-rea-sug]').forEach((b) =>
    b.addEventListener('click', () => {
      reaMotivo = b.dataset.reaSug
      gxGo('rea')
    }),
  )
  const ta = $('#rea-motivo')
  if (ta)
    ta.addEventListener('input', (e) => {
      reaMotivo = e.target.value
      $('#rea-count').textContent = reaMotivo.length
      const ok = reaMotivo.trim().length >= 15 && reaCheck
      const btn = $('#rea-go')
      btn.disabled = !ok
      btn.textContent = ok ? 'REATIVAR CONTA' : 'PREENCHA O MOTIVO PARA CONTINUAR'
    })
  const ck = $('#rea-check')
  if (ck)
    ck.addEventListener('change', (e) => {
      reaCheck = e.target.checked
      gxGo('rea')
    })
  const tg = $('#rea-toggle')
  if (tg)
    tg.addEventListener('change', (e) => {
      reaToggle = e.target.checked
    })
  const go2 = $('#rea-go')
  if (go2)
    go2.addEventListener('click', () => {
      reaState = 'ok'
      reaMotivo = ''
      reaCheck = false
      toast('Conta reativada · registro auditável gravado', 'ok')
      gxGo('rea')
    })
  const cn = $('#rea-cancel')
  if (cn)
    cn.addEventListener('click', () => {
      reaMotivo = ''
      reaCheck = false
      gxGo('aprov')
    })
  $$('[data-rea-act]').forEach((b) =>
    b.addEventListener('click', () => {
      if (b.dataset.reaAct === 'outra') {
        reaState = 'susp'
        reaMotivo = ''
        reaCheck = false
        gxGo('rea')
      } else toast('Registro aberto em modo leitura', 'ok')
    }),
  )
}
function gxBind() {
  $$('#s-admin [data-gx]').forEach((b) => {
    if (!b.closest('#gx-nav') && !b.dataset.bound) {
      b.dataset.bound = 1
      b.addEventListener('click', () => gxGo(b.dataset.gx))
    }
  })
  $$('#gx-nav .gx-item').forEach((b) => {
    if (!b.dataset.bound) {
      b.dataset.bound = 1
      b.addEventListener('click', () => gxGo(b.dataset.gx))
    }
  })
  $$('[data-gxlink]').forEach((b) => b.addEventListener('click', () => gxGo(b.dataset.gxlink)))
  const vd = $('#gx-vdesg')
  if (vd) vd.addEventListener('click', () => gxGo('desg'))
  $$('[data-gxfilter]').forEach((b) =>
    b.addEventListener('click', () => {
      gxState.filter = b.dataset.gxfilter
      gxGo('frota')
    }),
  )
  $$('[data-mchk]').forEach((b) =>
    b.addEventListener('click', () => {
      gxState.sel[b.dataset.mchk] = !gxState.sel[b.dataset.mchk]
      gxGo('manut')
    }),
  )
  const ag = $('#gx-agendar')
  if (ag)
    ag.addEventListener('click', () => {
      toast(gxSelCount() + ' revisões agendadas', 'ok')
      gxState.sel = {}
      gxGo('manut')
    })
  const vdb = $('#gx-vdesg')
  if (vdb) vdb.addEventListener('click', () => gxGo('desg'))
  const sv = $('#gx-save-veh')
  if (sv) sv.addEventListener('click', gxSaveVeh)
  const sm = $('#gx-save-mot')
  if (sm) sm.addEventListener('click', gxSaveMot)
  const vp = $('#gx-vplaca')
  if (vp) vp.addEventListener('input', gxValidaPlaca)
  ;['gx-mnome', 'gx-mlogin', 'gx-mcnh'].forEach((id) => {
    const el = $('#' + id)
    if (el) el.addEventListener('input', gxValidaMot)
  })
  $$('[data-gxcat]').forEach((b) =>
    b.addEventListener('click', () => {
      gxState.cat = b.dataset.gxcat
      gxGo('novo-veh')
    }),
  )
  const fg = $('#gx-q')
  if (fg)
    fg.addEventListener('input', (e) => {
      gxState.q = e.target.value
      gxRenderFrotaList()
    })
}
function gxDash() {
  return (
    '<div class="gx-kpis">' +
    '<div class="gx-card gx-kpi"><span class="ico">▤</span><div class="gx-lbl">Veículos totais</div><div class="gx-val">22</div><div class="gx-ctx">112 pneus codificados</div></div>' +
    '<div class="gx-card gx-kpi"><span class="ico">✓</span><div class="gx-lbl">Veículos ativos</div><div class="gx-val" style="color:var(--green)">20</div><div class="gx-ctx">91% da frota liberada</div></div>' +
    '<div class="gx-card gx-kpi"><span class="ico">◉</span><div class="gx-lbl">Motoristas ativos</div><div class="gx-val" style="color:var(--cyan)">3</div><div class="gx-ctx">2 online agora</div></div>' +
    '<div class="gx-card gx-kpi"><span class="ico">⚙</span><div class="gx-lbl">Em manutenção</div><div class="gx-val" style="color:var(--amber)">2</div><div class="gx-ctx">LLQ6J63 e PBK7F20</div></div>' +
    '</div>' +
    '<div class="gx-cols">' +
    '<div class="gx-card"><div class="gx-h">Vehicle List</div><div class="gx-s">Gerencie os veículos da frota</div>' +
    '<table class="gx-tbl"><thead><tr><th>Veículo</th><th>Placa</th><th>Status</th><th>Localização</th><th>Última atividade</th></tr></thead><tbody>' +
    '<tr><td>Caminhão Truck 2018 · Bio 01</td><td class="mono">CPG3164</td><td>' +
    gxStOk() +
    '</td><td>Pátio Central</td><td>5 min atrás</td></tr>' +
    '<tr><td>Van 2021 · Bio 07</td><td class="mono">RBQ8C44</td><td>' +
    gxStOk() +
    '</td><td>Filial Campinas</td><td>22 min atrás</td></tr>' +
    '<tr><td>Carro Leve 2022 · Bio 09</td><td class="mono">SCY1J57</td><td>' +
    gxStOk() +
    '</td><td>Filial Campinas</td><td>40 min atrás</td></tr>' +
    '<tr><td>Caminhão Truck 2017 · Bio 04</td><td class="mono">LLQ6J63</td><td>' +
    gxStMan() +
    '</td><td>Oficina Norte</td><td>2h atrás</td></tr>' +
    '<tr><td>Van 2020 · Bio 12</td><td class="mono">PBK7F20</td><td>' +
    gxStMan() +
    '</td><td>Oficina Norte</td><td>2h atrás</td></tr>' +
    '</tbody></table>' +
    '<button class="gx-link" data-gxlink="frota">Ver todos os 22 veículos →</button></div>' +
    '<div class="gx-card"><div class="gx-h">Driver List</div><div class="gx-s">Motoristas e credenciais de acesso</div>' +
    '<div class="gx-drv">' +
    gxAv('CS') +
    '<div style="flex:1;min-width:0"><div style="font-size:12px">Carlos Silva</div><div class="mono" style="font-size:10px;color:var(--muted)">username: carlos.silva</div></div><div style="text-align:right;font-size:9px"><div style="color:var(--green)">● online</div><div style="color:var(--muted)">5m atrás</div></div></div>' +
    '<div class="gx-drv">' +
    gxAv('AP') +
    '<div style="flex:1;min-width:0"><div style="font-size:12px">Ana Pereira</div><div class="mono" style="font-size:10px;color:var(--muted)">username: ana.pereira</div></div><div style="text-align:right;font-size:9px"><div style="color:var(--green)">● online</div><div style="color:var(--muted)">32m atrás</div></div></div>' +
    '<div class="gx-drv">' +
    gxAv('RM') +
    '<div style="flex:1;min-width:0"><div style="font-size:12px">Rafael Moura</div><div class="mono" style="font-size:10px;color:var(--muted)">username: rafael.moura</div></div><div style="text-align:right;font-size:9px"><div style="color:var(--muted)">○ offline</div><div style="color:var(--muted)">1h 12m atrás</div></div></div>' +
    '<button class="gx-link" data-gxlink="mot">Ver todos os 3 motoristas →</button></div>' +
    '</div>' +
    '<div class="gx-note" style="margin-top:10px;border-left-color:var(--cyan)"><b style="color:var(--cyan)">DADOS DO BANCO</b> · Os números desta tela vêm de rows.length. A referência visual mostra 24 veículos e 12 motoristas — se a operação tiver 24, faltam 2 placas reais no seed.</div>'
  )
}
function gxFleetRows() {
  const f = gxState.filter || 'todos',
    q = (gxState.q || '').toLowerCase()
  return GX_FLEET.filter((v) => {
    if (f === 'liberados' && v[5] !== 'ok') return false
    if (f === 'manut' && v[5] !== 'man') return false
    if (f === '6p' && v[4] !== 6) return false
    if (f === '4p' && v[4] !== 4) return false
    if (GX_CATS.includes(f) && v[2] !== f) return false
    if (q && !(v[1].toLowerCase().includes(q) || v[2].toLowerCase().includes(q))) return false
    return true
  })
}
function gxFrotaCard(v) {
  const st = v[5] === 'man' ? gxStMan() : gxStOk()
  return (
    '<div class="gx-veh"><div class="row" style="display:flex;justify-content:space-between;align-items:center;gap:6px"><span style="font-weight:800;font-size:12px">' +
    v[0] +
    ' · <span class="mono">' +
    v[1] +
    '</span></span>' +
    st +
    '</div>' +
    '<div style="font-size:10px;color:var(--muted);margin-top:4px">' +
    v[2] +
    ' · ' +
    v[3] +
    ' · ' +
    v[4] +
    ' pneus · ' +
    (v[4] === 6 ? 13 : 11) +
    ' fotos</div>' +
    '<div class="gx-code">' +
    Array.from({ length: v[4] }, (_, i) => 'P-' + v[1] + '-P0' + (i + 1)).join(' · ') +
    '</div></div>'
  )
}
