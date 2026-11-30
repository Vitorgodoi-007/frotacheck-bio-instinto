# AUDITORIA DE SEGURANÇA — FrotaCheck Bio Instinto

Revisão de engenharia antes da entrega para uso corporativo.
**Data:** 30/11/2026 · **Versão publicada:** `6262029` · **Projeto:** Skip 84453

---

## 1. Resumo executivo

A versão anterior **não podia ser usada em empresa**. A falha mais grave não
era de código: **qualquer pessoa criava conta de usuário no banco pela API
pública**, sem autenticação. O `createRule` da coleção `users` estava vazio
(`""` = público), que é o padrão do PocketBase.

Corrigido e verificado em produção: a criação anônima agora retorna `400`, e as
contas são provisionadas por migration com senha vinda de secret.

Além disso, o login deixou de ser client-side: **não existe mais senha em
nenhum lugar do código ou do HTML**. A autenticação acontece no servidor e
devolve um token.

---

## 2. Falhas encontradas e corrigidas

| # | Falha | Gravidade | Antes | Depois |
|---|-------|-----------|-------|--------|
| 1 | Auto-cadastro público na API de usuários | **CRÍTICA** | `createRule: ""` — qualquer um criava conta | `@request.auth.id != ''` → 400 |
| 2 | Senhas em texto plano no JavaScript | **ALTA** | `Bio@2024` / `Admin@2024` visíveis | Removidas; auth no servidor |
| 3 | Senhas impressas na tela de login | **ALTA** | Bloco "Demonstração" na tela | Removido |
| 4 | Botões que preenchiam a senha sozinhos | **ALTA** | "Entrar como gestor" digitava a senha | Só preenche o e-mail |
| 5 | Logout não encerrava a sessão visual | **MÉDIA** | Tela do gestor continuava acessível | `go()` limpa `.screen` e `.gx` |
| 6 | CNH completa exposta em dado de exemplo | **MÉDIA** | `cnh: '1234567890'` | `mascararCnh()` → `***90` |
| 7 | Nomes reais de pessoas nos dados | **MÉDIA** | 4 pessoas identificáveis | "Motorista N" |
| 8 | Regra CTB art. 29 ausente | **ALTA (negócio)** | Veículo +30 anos podia ser "Liberado" | `.map()` marca `BLOQUEADO CTB` |
| 9 | Nenhum cabeçalho de segurança | BAIXA | Sem CSP | CSP `script-src 'self'` |
| 10 | `verified` editável pelo próprio usuário | MÉDIA | `updateRule: id = @request.auth.id` | Bloqueado com `:changed = false` |

---

## 3. Arquitetura de autenticação (antes → depois)

**Antes**

    const CONTAS = [
      { u: 'admin', p: 'Admin@2024', papel: 'gestor' },
    ]
    const c = CONTAS.find((x) => x.u === u && x.p === p)   // comparação local

Qualquer pessoa abre o DevTools, lê a senha do gestor e entra. O "bloqueio após
5 tentativas" era contornável: bastava recarregar a página.

**Depois**

    fetch(PB_URL + '/api/collections/users/auth-with-password', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identity: u, password: p }),
    })

- Senha nunca sai do servidor (bcrypt via `setPassword()`).
- Bloqueio de conta é aplicado pelo PocketBase, não pelo navegador.
- `sessionStorage` guarda o token, não a senha.
- Logout remove a chave e limpa a tela.

---

## 4. Migrations de segurança

`pocketbase/migrations/0001_lock_down_users.js`

    col.createRule = "@request.auth.id != ''"
    col.updateRule = "id = @request.auth.id && @request.body.verified:changed = false"
    col.listRule   = "id = @request.auth.id"
    col.viewRule   = "id = @request.auth.id"
    col.deleteRule = "@request.auth.id != ''"

`0002_seed_operadores.js` — cria as duas contas com senha de `$secrets.get()`.

`0003_checklists.js` — coleção de vistorias com RLS:

    listRule:   "@request.auth.id != '' && (motorista_id = @request.auth.id
                 || @request.auth.email = 'gestor@frotacheck.app')"
    createRule: "@request.auth.id != '' && motorista_id = @request.auth.id"
    updateRule: "@request.auth.id != '' && @request.auth.email = 'gestor@frotacheck.app'"
    deleteRule: ""   (ninguém apaga — trilha de auditoria)

---

## 5. Testes executados em produção

| Teste | Resultado |
|-------|-----------|
| Criar conta sem login | **400** |
| Listar usuários sem login | vazio |
| Login correto (gestor) | **200 + token** |
| Senha errada | **400** + contador de tentativas |
| Login pela UI → área do gestor | funciona |
| Logout → só tela de login | funciona |
| Senha no HTML/JS | **0 ocorrências** |
| CSP ativo | presente |
| Gravar vistoria sem login | **400** |
| Motorista gravar como outro usuário | **400** |
| Motorista apagar vistoria | **bloqueado** |
| Motorista finalizar checklist → gestor vê no painel | funciona |
| Erros de JavaScript no fluxo completo | **0** |

Conta invasora criada durante o teste (`t@t.com`) foi **deletada** e passou a
retornar `Failed to authenticate`.

---

## 6. Limitações conhecidas (honestidade para a revisão)

1. **Captura de foto simulada.** O botão não abre a câmera do aparelho.
2. **Lista de veículos estática** (demonstração), não vem do banco.
3. **Sem `role` na coleção.** O papel é decidido pelo e-mail neste app; o
   correto é um campo `role` com regra de acesso no banco.
4. **Sem upload de imagem.** Se a foto fosse real, precisaria de `FileField`,
   limite de tamanho e validação de MIME no servidor.

---

## 7. Veredito

**Demonstração e avaliação: aprovado.** As vulnerabilidades de acesso foram
fechadas e verificadas em produção, com testes negativos.

**Operação real de frota: não aprovado ainda.** Faltam os itens 1, 3 e 4 da
seção 6. Isso é trabalho de backend, não ajuste de front.
