function renderHome() {
  renderStrip()
  renderQueue()
}
renderHome()

function renderAbertura() {
  const inp = $('#km-inicial-input')
  inp.value = kmInicialValue
  const btn = $('#btn-start-capture')
  btn.disabled = !inp.value.trim()
  $('#card-stale').style.display = catalogStale ? 'block' : 'none'
  $$('#demo-abertura-seg button').forEach((b) =>
    b.classList.toggle('on', (b.dataset.cat === 'offline') === catalogStale),
  )
}
$('#km-inicial-input').addEventListener('input', (e) => {
  kmInicialValue = e.target.value
  $('#btn-start-capture').disabled = !kmInicialValue.trim()
})
$$('#demo-abertura-seg button').forEach((b) =>
  b.addEventListener('click', () => {
    catalogStale = b.dataset.cat === 'offline'
    renderAbertura()
    if (catalogStale) toast('Catálogo marcado como desatualizado (fleet_data_stale)', 'err')
    else toast('Catálogo sincronizado com a nuvem', 'ok')
  }),
)
$('#btn-start-capture').addEventListener('click', () => {
  const v = parseKm(kmInicialValue)
  if (v === null) {
    toast('Digite o KM inicial', 'err')
    $('#km-inicial-input').focus()
    return
  }
  if (v > 3000000) {
    toast('KM inicial fora de faixa — confira o painel', 'err')
    return
  }
  kmInicialVal = v
  const fin = $('#fech-km-final-input')
  if (fin) delete fin.dataset.userEdited
  toast('Abertura registrada • iniciando checklist', 'ok')
  go('check')
})

function placaTem6Pneus(p) {
  return !(
    p === 'RBQ8C44' ||
    p === 'RCL2B39' ||
    p === 'SCY1J57' ||
    p === 'TFU3C83' ||
    p === 'JIG7J68' ||
    p === 'PBK7F20' ||
    p === 'SDA4H88' ||
    p === 'SDA5I18' ||
    p === 'SDD1J28' ||
    p === 'SDA4G78'
  )
}

function getCurrentPhaseName() {
  const nextIdx = captured.indexOf(false)
  if (nextIdx === -1) return 'Concluído'
  const slot = ALL_SLOTS[nextIdx]
  const p = PHASES.find((ph) => ph.id === slot.phaseId)
  return p ? p.title.replace('FASE ', 'Fase: ') : 'Checklist'
}

const PHASE_BOX = {
  abertura: '#slots-abertura',
  exterior: '#slots-exterior',
  pneus: '#slots-pneus',
  interior: '#slots-interior',
  fechamento: '#slots-fechamento',
}

function slotCard(slot) {
  const isDone = captured[slot.idx]
  const isNext = !isDone && captured.slice(0, slot.idx).every(Boolean)
  const isFinal = !!slot.isFinal
  let cls = 'slot'
  if (isFinal && isNext) {
    cls += ' final next'
  } else if (isFinal) {
    cls += ' final'
  } else if (isNext) {
    cls += ' next'
  }
  if (!isDone && !isNext) cls += ' locked'

  let right
  if (isDone) {
    right = '<span class="check-ic" aria-label="concluído"></span>'
  } else if (isNext && !isFinal) {
    right =
      '<button class="btn btn-primary btn-sm" data-take="' +
      slot.idx +
      '" style="width:auto">TIRAR</button>'
  } else if (isNext && isFinal) {
    right =
      '<button class="btn btn-orange btn-sm" data-take="' +
      slot.idx +
      '" style="width:auto">FINALIZAR</button>'
  } else {
    right = '<span class="lock-ic" style="color:var(--muted)" aria-label="bloqueado"></span>'
  }

  const thumb = isDone ? '<div class="thumb"></div>' : '<div class="thumb empty"></div>'
  const stamps = isDone
    ? '<div class="row-l mt8"><span class="stamp p-green">ÍNTEGRA</span><span class="stamp p-cyan">DISCO</span></div>'
    : ''
  const codeHtml = slot.code
    ? '<span class="mono" style="font-size:11px;color:var(--muted)">' + esc(slot.code) + '</span>'
    : ''
  const subHtml = slot.sub ? '<div class="caption">' + esc(slot.sub) + '</div>' : ''

  return (
    '<div class="' +
    cls +
    '" data-idx="' +
    slot.idx +
    '">' +
    thumb +
    '<div style="flex:1;min-width:0">' +
    '<div class="row"><div class="t" style="font-weight:800;font-size:14px' +
    (isFinal ? ';color:var(--orange)' : '') +
    '">' +
    slot.num +
    ' · ' +
    esc(slot.name) +
    '</div>' +
    codeHtml +
    '</div>' +
    subHtml +
    stamps +
    '</div>' +
    '<div style="margin-left:6px">' +
    right +
    '</div>' +
    '</div>'
  )
}

function renderSlots() {
  const doneCount = captured.filter(Boolean).length
  const pct = Math.round((doneCount / ALL_SLOTS.length) * 100)

  const bar = $('#chk-bar')
  if (bar) bar.style.width = pct + '%'
  const dot = $('#chk-dot')
  if (dot) dot.style.left = 'calc(' + pct + '% - 5px)'
  const pt = $('#chk-prog-title')
  if (pt) pt.textContent = 'PROGRESSO: ' + doneCount + '/' + ALL_SLOTS.length
  const ph = $('#chk-phase-label')
  if (ph) ph.textContent = getCurrentPhaseName()
  const tpPneus = chkTireCount()
  const idxPneus = PHASES.find((p) => p.id === 'pneus').slots.map((s) => s.idx)
  chkTires = new Array(6)
    .fill(false)
    .map((_, i) => (i < idxPneus.length ? !!captured[idxPneus[i]] : false))
  const req = $('#chk-req')
  if (req) {
    req.textContent = 'Pneus ' + chkTires.slice(0, tpPneus).filter(Boolean).length + '/' + tpPneus
  }

  const pneusFase = PHASES.find((p) => p.id === 'pneus')
  if (pneusFase) {
    const tp = chkTireCount()
    if (tp === 4 && pneusFase.slots.length === 6) {
      pneusFase.slots = pneusFase.slots.slice(0, 4)
      pneusFase.slots[2].name = 'Pneu P03'
      pneusFase.slots[2].code = 'P-' + chkPlate + '-P03'
      pneusFase.slots[3].name = 'Pneu P04'
      pneusFase.slots[3].code = 'P-' + chkPlate + '-P04'
    }
  }

  ALL_SLOTS.length = 0
  PHASES.forEach((p) =>
    p.slots.forEach((s) => ALL_SLOTS.push(Object.assign({}, s, { phaseId: p.id }))),
  )

  PHASES.forEach((p) => {
    const box = document.querySelector(PHASE_BOX[p.id])
    if (!box) return
    box.innerHTML = p.slots.map(slotCard).join('')
  })

  $$('[data-take]').forEach((b) => b.addEventListener('click', () => openCamera(+b.dataset.take)))

  const completo = captured.every(Boolean)
  const btn = $('#chk-next')
  if (btn) btn.disabled = !completo
  const foot = $('#chk-foot')
  if (foot) {
    const tp = chkTireCount()
    const focos = captured.filter(Boolean).length,
      pn = chkTires.slice(0, tp).filter(Boolean).length
    foot.innerHTML = 'Fotos ' + focos + '/' + ALL_SLOTS.length + '<br>Pneus ' + pn + '/' + tp
    foot.style.color = completo ? '#22c55e' : '#8FA6C9'
  }
}
let pendingIdx = null
function openCamera(i) {
  pendingIdx = i
  const slot = ALL_SLOTS[i]
  $('#cam-top').textContent = slot.num + '/13 • ' + slot.name
  $('#cam-steps').style.display = 'none'
  $('#cam-steps').innerHTML = ''
  $('#shutter').style.pointerEvents = 'auto'
  $('#cam').classList.add('open')
}
$('#cam-close').addEventListener('click', () => $('#cam').classList.remove('open'))

$('#shutter').addEventListener('click', () => {
  if (pendingIdx === null) return
  const i = pendingIdx
  const slot = ALL_SLOTS[i]
  const labels = [
    'capturando…',
    i === 0 || i === 12
      ? 'comprimindo para 1600px · q0.85 (prova de KM)'
      : 'comprimindo para 1280px · q0.7',
    'gravando em documentDirectory…',
    'calculando SHA-256 e enfileirando digest…',
  ]
  const box = $('#cam-steps')
  box.style.display = 'block'
  box.innerHTML = labels
    .map((l) => '<div class="st"><span class="ic"></span><span>' + l + '</span></div>')
    .join('')
  $('#shutter').style.pointerEvents = 'none'
  const rows = Array.from(box.querySelectorAll('.st'))
  let k = 0
  const step = () => {
    if (k > 0) {
      rows[k - 1].classList.remove('run')
      rows[k - 1].classList.add('done')
    }
    if (k < rows.length) {
      rows[k].classList.add('run')
      k++
      setTimeout(step, 500)
    } else {
      setTimeout(() => {
        $('#cam').classList.remove('open')
        captured[i] = true
        done = captured.filter(Boolean).length
        pendingIdx = null
        if (slot.isFinal) {
          toast('Foto do odômetro registrada em alta resolução', 'ok')
          go('fechamento')
        } else if (slot.isTire) {
          const nextTire =
            ALL_SLOTS[i + 1] && ALL_SLOTS[i + 1].isTire
              ? ALL_SLOTS[i + 1].name.replace('Pneu ', '')
              : 'Interior'
          toast(slot.name + ' registrado — próximo: ' + nextTire, 'ok')
          renderSlots()
        } else {
          toast(slot.name + ' registrado em disco', 'ok')
          renderSlots()
        }
      }, 320)
    }
  }
  step()
})

$('#s-check').addEventListener('click', (e) => {
  const sl = e.target.closest('.slot.locked')
  if (sl) toast('Siga a ordem das fotos', 'err')
})

function renderFechamento() {
  $$('#demo-fechamento-seg button').forEach((b) =>
    b.classList.toggle('on', b.dataset.fmode === fechamentoMode),
  )
  const iniValEl = $('#fech-km-ini-val')
  const iniBadge = $('#fech-km-ini-badge')
  const finInput = $('#fech-km-final-input')
  const stateBox = $('#fech-state-box')
  const btnFinal = $('#btn-finalizar-fechamento')

  if (fechamentoMode === 'valido') {
    iniValEl.textContent = fmtKm(kmInicialVal)
    iniValEl.style.color = '#fff'
    iniBadge.className = 'pill p-green'
    iniBadge.textContent = 'CAPTURADO'
    if (!finInput.dataset.userEdited) finInput.value = String(kmInicialVal + 82)
    const fin = parseKm(finInput.value)
    const ini = kmInicialVal
    const errEl = $('#fech-km-err')
    if (fin === null) {
      stateBox.innerHTML =
        '<div class="card" style="border-color:var(--amber);background:rgba(255,180,0,.08)"><div class="row"><span class="caption" style="color:#fff">Informe o KM final lido no painel.</span></div></div>'
      btnFinal.disabled = true
      if (errEl) {
        errEl.style.display = 'none'
      }
    } else if (fin < ini) {
      const dist = Math.max(0, ini - fin)
      stateBox.innerHTML =
        '<div class="card" style="border-color:var(--red);background:rgba(220,38,38,.08)"><div class="row"><div class="row-l"><span style="font-weight:700;color:var(--red)">KM final menor que o inicial</span></div><span class="pill p-red">Inválido</span></div><p class="caption" style="color:#fff;margin-top:6px">Final ' +
        fmtKm(fin) +
        ' é ' +
        fmtKm(dist) +
        ' km abaixo da abertura (' +
        fmtKm(ini) +
        '). Se houve troca de painel, use o modo <b>menor que inicial</b> e marque a virada de odômetro.</p></div>'
      btnFinal.disabled = true
      if (errEl) {
        errEl.textContent = 'KM final não pode ser menor que o inicial.'
        errEl.style.display = 'block'
      }
    } else {
      const dist = fin - ini
      stateBox.innerHTML =
        '<div class="card" style="border-color:var(--green);background:rgba(46,204,113,.08)"><div class="row"><div class="row-l"><span class="check-ic"></span><span style="font-weight:700">Distância percorrida: ' +
        fmtKm(dist) +
        ' km</span></div><span class="pill p-green">Válido</span></div></div>'
      btnFinal.disabled = false
      if (errEl) {
        errEl.style.display = 'none'
      }
    }
  } else if (fechamentoMode === 'menor') {
    iniValEl.textContent = '187.430'
    iniValEl.style.color = '#fff'
    iniBadge.className = 'pill p-green'
    iniBadge.textContent = 'CAPTURADO'
    finInput.value = '001240'

    let switchHtml =
      '<div class="card" style="border-color:var(--amber);background:rgba(255,180,0,.08)">' +
      '<div class="row">' +
      '<div class="label-cap" style="color:var(--amber)">KM FINAL MENOR QUE O INICIAL</div>' +
      '<div class="row-l"><span class="caption" style="font-size:11px;color:#fff">Virada de odômetro</span><label class="switch"><input type="checkbox" id="switch-rollover" ' +
      (rolloverChecked ? 'checked' : '') +
      '><span class="switch-slider"></span></label></div>' +
      '</div>' +
      '<p class="caption" style="color:#fff;margin-top:8px">Só marque se houve troca de odômetro ou de painel. Caso contrário, corrija o número — o registro será sinalizado ao gestor.</p>' +
      '</div>'

    if (rolloverChecked) {
      switchHtml +=
        '<div class="card" style="border-color:var(--green);background:rgba(46,204,113,.08);margin-top:8px"><div class="row"><span class="caption" style="color:#fff">Registro válido • distância não calculável <span class="mono" style="color:var(--cyan)">(rollover_uncomputable)</span></span><span class="pill p-green">Liberado</span></div></div>'
      btnFinal.disabled = false
    } else {
      switchHtml +=
        '<div style="color:var(--red);font-size:12px;font-weight:700;margin:8px 0 12px;padding:4px 2px">KM final menor que o inicial. Confirme a virada de odômetro ou corrija.</div>'
      btnFinal.disabled = true
    }
    stateBox.innerHTML = switchHtml

    const sw = $('#switch-rollover')
    if (sw) {
      sw.addEventListener('change', (e) => {
        rolloverChecked = e.target.checked
        renderFechamento()
      })
    }
  } else if (fechamentoMode === 'sem_km') {
    iniValEl.textContent = 'não registrado'
    iniValEl.style.color = 'var(--amber)'
    iniBadge.className = 'pill p-amber'
    iniBadge.textContent = 'AUSENTE'
    finInput.value = '187512'
    stateBox.innerHTML =
      '<div class="card" style="border-color:var(--amber);background:rgba(255,180,0,.08)"><div class="label-cap" style="color:var(--amber)">SEM KM INICIAL</div><p class="caption" style="color:#fff;margin-top:6px">A abertura não registrou o KM. A distância não será calculável e o checklist ficará como <span class="mono" style="color:var(--amber)">missing_start</span>.</p></div>'
    btnFinal.disabled = false
  }
}

$('#fech-km-final-input').addEventListener('input', (e) => {
  e.target.dataset.userEdited = '1'
  if (fechamentoMode === 'valido') renderFechamento()
})
$$('#demo-fechamento-seg button').forEach((b) =>
  b.addEventListener('click', () => {
    fechamentoMode = b.dataset.fmode
    rolloverChecked = false
    delete $('#fech-km-final-input').dataset.userEdited
    renderFechamento()
  }),
)
$('#btn-finalizar-fechamento').addEventListener('click', () => {
  toast('Checklist concluído e assinado • OS gerada', 'ok')
  captured = new Array(13).fill(true)
  done = 13
  go('success')
})
