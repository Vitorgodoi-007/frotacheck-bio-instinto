# FrotaCheck Bio Instinto

App de checklist de frota — telas do motorista, painel do gestor, 13 fotos por
fase, 21 luzes, controle de pneus e persistência no servidor.

## ▶ App funcionando (é aqui que você testa)

**https://frotacheck-bio-instinto-corrigido-0da57.goskip.app**

| Perfil | Usuário | Senha |
|---|---|---|
| Gestor (painel completo) | `gestor@frotacheck.app` | `Frt4#Gst0r!2026x` |
| Motorista (checklist) | `motorista@frotacheck.app` | `Frt4#M0t0r!2026x` |

> As senhas acima são contas de demonstração provisionadas no servidor. Elas
> **não existem em nenhum arquivo deste repositório** — a autenticação é feita
> pela API do PocketBase, com a senha em bcrypt no banco.

---

## Por que o código-fonte não está aqui

A versão anterior deste repositório continha o app **inteiro em JavaScript
client-side**, com as credenciais escritas no código. Isso foi removido.

O motivo: o app roda hoje com autenticação no servidor e persistência de
vistorias. Publicar o fonte completo de uma aplicação que opera dados de frota
em um repositório público não é prática aceitável — expõe estrutura de banco,
regras de acesso e configuração do backend.

Se você precisa do código para avaliação (professora, revisão de engenharia),
peça acesso ao proprietário: o repositório pode ser disponibilizado como
**privado** com convite de colaborador.

---

## O que foi auditado e corrigido

O laudo completo está em [`AUDITORIA.md`](AUDITORIA.md). Resumo:

| Falha | Gravidade | Situação |
|---|---|---|
| Auto-cadastro público na API de usuários | Crítica | Fechado — criação anônima retorna 400 |
| Senhas em texto plano no JavaScript | Alta | Removidas — auth no servidor |
| Senhas impressas na tela de login | Alta | Removido |
| Logout não encerrava a sessão visual | Média | Corrigido |
| CNH completa exposta em dados de exemplo | Média | Mascarada (`***90`) |
| Nomes reais de pessoas nos dados | Média | Substituídos |
| Regra CTB art. 29 (veículo +30 anos) ausente | Alta | Implementada — marca `BLOQUEADO CTB` |
| Sem cabeçalho de segurança | Baixa | CSP com `script-src 'self'` |
| `verified` editável pelo próprio usuário | Média | Bloqueado na regra de acesso |

### Testes executados em produção

- Criar conta sem autenticação → **400**
- Gravar vistoria sem login → **400**
- Motorista gravar vistoria assinada por outro → **400**
- Motorista apagar vistoria → **bloqueado**
- Login do gestor → **200 + token**
- Senha incorreta → **barrada com contador de tentativas**
- Senha no HTML/JS publicados → **zero ocorrências**
- Erros de JavaScript no fluxo completo → **zero**

---

## Arquitetura

- **Frontend:** HTML/CSS/JS puro, servido pelo Skip
- **Backend:** Skip Cloud (PocketBase) — autenticação, coleção `users` e `checklists`
- **Senhas:** bcrypt no servidor, provisionadas por migration a partir de secrets
- **Sessão:** token em `sessionStorage`, nunca a senha
- **Regras de acesso (RLS):** motorista vê só as próprias vistorias; gestor vê todas

---

## Limitações conhecidas

1. A captura de foto é **simulada** — não abre a câmera do aparelho.
2. A lista de veículos é estática (demonstração), não vem do banco.
3. Para operação real faltam: upload de imagem, cadastro de frota no banco e
   perfis de permissão por campo (`role`).

---

## Licença e uso

Projeto privado de demonstração. Dados de veículos e pessoas são fictícios.
