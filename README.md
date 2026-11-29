# FrotaCheck Bio Instinto

Simulador completo do app de checklist de frota **FrotaCheck Bio Instinto** — telas do motorista, painel do gestor, pipeline de imagem, fila de envio, offline grant e auditoria de captura.

Esta é a **versão corrigida**: parti do app original e fechei 14 defeitos e falhas de segurança. O laudo do que estava errado e do que mudou está em [`AUDITORIA.md`](AUDITORIA.md).

**Ver rodando:** https://frotacheck-bio-instinto-corrigido-0da57.goskip.app

---

## Como rodar

É só HTML, CSS e JavaScript puro — sem build, sem dependência, sem instalação.

```bash
git clone https://github.com/Vitorgodoi-007/frotacheck-bio-instinto.git
cd frotacheck-bio-instinto
python3 -m http.server 8000
```

Abra `http://localhost:8000/app.html`.

> Precisa de um servidor local (não abra o `app.html` com dois cliques): o navegador bloqueia o carregamento dos arquivos `.js` por `file://`.

## Acessos de demonstração

| Perfil | Usuário | Senha |
|---|---|---|
| Motorista | `carlos.silva` | `Bio@2024` |
| Motorista | `ana.pereira` | `Bio@2024` |
| Gestor | `admin` | `Admin@2024` |

Senha errada 5 vezes bloqueia a conta por 15 minutos — isso é a correção nº 2, não um bug.

## O que tem dentro

**Lado do motorista**
- Login com validação, contagem de tentativas e bloqueio progressivo
- Abertura de checklist com KM inicial
- Captura em 5 fases: abertura, exterior, pneus, interior, fechamento — **13 fotos**, uma por posição de pneu
- 21 lâmpadas em 14 grupos, com contagem correta (o original mostrava `/21` mas somava 19)
- Fluidização (óleo e arrefecimento) com 3 estados
- Fechamento de KM com 3 estados válidos: normal, menor que o inicial (virada de odômetro) e sem KM
- Fila de envio com dead letter, backoff e jitter
- Tela de permissão de câmera negada

**Lado do gestor**

9 abas: Dashboard, Frota, Motoristas, Rotas, Manutenção, Relatórios, Aprovações de bloqueio, Reativações e Configurações — mais o Relatório de Desgaste por Eixo.

## Estrutura

```
app.html      # markup das 14 telas + overlays
app.css       # base, componentes e o "celular"
app5.css      # painel do gestor
app6.css      # aprovações, reativações e painel de teste
app1.js       # estado, login, home, abertura, checklist, fechamento
app2.js       # permissão, sucesso, falhas, descarte, gestor (núcleo)
app3.js       # frota, motoristas, rotas, manutenção, desgaste, aprovações
app4.js       # validações, nonce, luzes, fluidos, inicialização
AUDITORIA.md  # o que estava errado e o que mudou
```

## Aviso importante

O app é **100% client-side**: estado em memória, sem backend, sem banco. O login corrigido é local — serve para o simulador ser honesto consigo mesmo, **não é segurança de produção**. Num app real, autenticação e autorização ficam no servidor.

Este é um material de estudo e demonstração. Não use como base de um sistema em produção sem mover autenticação, validação e persistência para o servidor.

## Licença

Uso livre para estudo. O app original não é meu; as correções e este repositório são.
