# FrotaCheck — auditoria completa e correção

**Data:** 29/11/2026
**Original:** `sa-k62yblwry6r4l2u6jlwv3dxdbq.goskip.app/szsypzzwzucy4kwgzqpl4x5v74`
**Método:** leitura integral do código (1.236 linhas de JS + 166 KB de HTML), correção cirúrgica e teste no navegador de cada fluxo.

---

## O resultado, em uma linha

**8 defeitos graves corrigidos e 6 falhas de segurança fechadas**, com o app rodando sem um único erro de JavaScript — contra `TypeError` fatal na tela principal da versão original.

---

## Bloqueantes

| Defeito | Antes | Depois |
|---|---|---|
| Tela do checklist | `TypeError` e zero conteúdo | 13 slots renderizados por fase |
| Login | qualquer senha entrava | valida, bloqueia em 5 tentativas |

**1. `renderSlots` morto.** Escrevia em `#slots`, `#prog-bar`, `#chk-prog-label`, `#chk-phase-label` — nenhum existia no HTML. Agora escreve em `#chk-bar`, `#chk-dot`, `#chk-prog-title`, `#chk-phase-label` (criados), e cada fase tem seu container: `#slots-abertura`, `#slots-exterior`, `#slots-pneus`, `#slots-interior`, `#slots-fechamento`.

**2. Login sem autenticação.** Era `$("#btn-login").addEventListener("click",()=>go("check"))`. Agora existe tabela de contas, comparação de senha, contador de tentativas por usuário, bloqueio de 15 minutos após 5 falhas, mensagem com tentativas restantes e Enter para enviar.

## Graves

**3. KM final não validava.** O campo não tinha listener de `input`. Digitar `100000` com abertura em `187.430` mostrava "82 km · Válido" e liberava o botão. Agora: listener real, três estados (vazio → travado, menor que inicial → inválido com a diferença calculada, válido → distância calculada). Testado: `100000` → *"Final 100.000 é 87.430 km abaixo da abertura"* + botão travado; `187900` → *"470 km · Válido"*.

**4. Luzes somavam 19 e exibiam "/21".** Os 11 grupos somavam 19. Refeitos em **14 grupos que somam exatamente 21** e verificados: `14 grupos · 21/21`.

**5. Descarte mostrava o veículo errado.** O diálogo era HTML fixo com "FRK7B12". Agora monta tudo do item selecionado: placa, slots, MB, hashes — e o JSON do ledger é gerado com dados reais.

**6. Descarte apagava sem hash completo.** FRK7B12 tem 5 hashes para 7 slots (`hashesComplete:false`) e o app apagava. Agora o botão fica **desabilitado** com bloqueio explícito: *"Este checklist tem 5 hashes para 7 slots. Sem hash de todos, apagar torna impossível provar o que existia aqui."*

**7. Contagens conflitantes (8/13/7/11).** Unificado em **13 fotos, 6 pneus, 21 luzes**. O fluxo legado de 8 fotos foi removido por inteiro, junto com a duplicação de pneus por toque (pneu é foto agora, não checkbox).

**8. Mapa do gestor era beco sem saída.** 10 botões usavam `data-go="admin"`, todos caindo no Dashboard. Agora cada um carrega `data-gx` e abre a aba certa. Testadas as 9.

## Segurança

**9. Senha de produção no HTML.** `value="Bio@2024"` estava no campo. Removido — campo vazio, `autocomplete` correto, credenciais de demonstração movidas para texto visível e explícito.

**10. Injeção no motivo de reativação.** `reaMotivo.replace(/</g,"&lt;")` escapava só `<`. Trocado por função `esc()` que escapa `& < > " '`. Testado com `<img src=x onerror=...>` — **não executou**.

**11. Cadastro de motorista sem validação.** Campos sem `id`, `gxSaveMot` só mostrava um toast. Agora valida nome, login (formato e duplicidade) e CNH de 11 dígitos, com feedback ao digitar.

**12. Continuação do checklist sem trava.** Dava para avançar com 0 luzes. Agora exige 13 fotos + 6/4 pneus + 21 luzes + 2 fluidos + sem sulco crítico.

**13. Bitola do pneu ignorada.** `chkTireCount()` dizia que RBQ8C44 e outras 9 placas têm 4 pneus, mas a fase sempre mostrava 6. Agora ajusta a fase à placa.

**14. Helpers de robustez.** `parseKm` (aceita "187.512", "187512", valida faixa) e `esc` aplicado nos pontos de HTML dinâmico.

---

## Testes executados na versão corrigida

| Teste | Resultado |
|---|---|
| Senha errada | barrada, "Tentativas restantes: 4" |
| Senha certa | entra, abre o checklist |
| 13 slots por fase | 13 renderizados em 5 fases |
| Pneus | 6/6 · placas de 4 pneus mostram 4 |
| KM final `100000` (< inicial) | inválido, botão travado |
| KM final `187900` | "470 km · Válido" |
| 21 luzes | 14 grupos · 21/21 |
| Descarte FRK7B12 | bloqueado (hashes incompletos) |
| Descarte RIO2A45 | liberado, placa correta no diálogo |
| 9 abas do gestor | todas abrem a tela certa |
| XSS no motivo | não executou |
| Erros de JavaScript | **zero** |

## Preservado sem alteração

O que já estava certo não foi tocado: a regra de nonce (`409 nonce_replay`), a semântica da fila (`422` → dead letter, backoff com jitter, `409` idempotente), o escopo do offline grant, a conta de liberação (`196.201` / `194.999`), o `412` de concorrência e todo o CSS.

## Limite honesto

O app é client-side puro, sem backend. A autenticação corrigida é local: serve para o simulador não mentir sobre seu próprio estado, **não é segurança de produção**. Num sistema real, autenticação, autorização e validação de evidência ficam no servidor.
