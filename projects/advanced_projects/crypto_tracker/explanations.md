# CryptoArb — Explicações Técnicas do Bot de Arbitragem

---

## 1. Camadas de Proteção Ativas

O bot opera com **8 camadas de segurança** simultâneas:

1. **VWAP** — Não opera sem liquidez confirmada no OrderBook
2. **Margem de 0.3%** — Só executa quando o lucro líquido (após taxas) é sólido
3. **Validação de Inventário Duplo** — Verifica saldo de USDT e da moeda antes de cada operação
4. **Execução Sequencial Protegida** — Compra primeiro, depois vende, com panic revert em caso de falha
5. **Panic Revert** — Reverte automaticamente se uma perna falhar
6. **Cooldown de 30s** — Evita cascata de falhas na mesma rota
7. **Verificação de Slippage** — Alerta se o preço executado divergir mais de 0.1% do esperado
8. **Log de Auditoria** — Cada operação real fica registrada em `real_trades.log`

---

## 2. Validação de Inventário Duplo + Execução Paralela (Passo a Passo)

### Cenário Real:
O bot detectou que **SOL** está custando $140 na **Binance** e $140.50 na **MEXC**. Spread de 0.35% — acima dos 0.3%, então ele decide agir. A partir daqui, o processo segue **5 etapas obrigatórias**:

---

### ETAPA 1 — Verificação de Liquidez (VWAP)

*Antes de tudo*, o bot olha o **livro de ofertas** das duas exchanges:
- Na Binance, verifica: *"Tem gente vendendo SOL suficiente para eu gastar $15?"*
- Na MEXC, verifica: *"Tem gente querendo comprar SOL suficiente para eu vender $15?"*

Se qualquer uma das duas não tiver liquidez, a operação é **descartada ali mesmo**. Nada acontece.

---

### ETAPA 2 — Validação de Inventário Duplo

O bot faz duas verificações de saldo **ao mesmo tempo** (em paralelo):

**Na Binance (onde vai COMPRAR):**
- 🔍 *"Eu tenho pelo menos $15 em USDT disponível aqui?"*
- Se não tiver → Operação cancelada com erro "Inventário insuficiente"

**Na MEXC (onde vai VENDER):**
- 🔍 *"Eu tenho pelo menos 0.107 SOL disponível aqui?"*
- Se não tiver → Operação cancelada com erro "Inventário insuficiente"

**Por que "Duplo"?** Porque ele precisa confirmar que você tem **dinheiro** na exchange de compra E **moeda** na exchange de venda. Sem os dois, não há como executar a arbitragem.

---

### ETAPA 3 — Cooldown Check

O bot verifica: *"Houve um Panic Revert nessa rota (SOL: Binance→MEXC) nos últimos 30 segundos?"*
- Se sim → Aguarda o cooldown terminar, operação adiada.
- Se não → Prossegue.

---

### ETAPA 4 — Execução Sequencial Protegida (O Momento Crucial)

Aqui é onde o dinheiro real se move. O bot executa as ordens **em sequência**, comprando primeiro e vendendo depois:

```
[Sequencial]
1. Binance: "COMPRAR 0.107 SOL a mercado" ($15)
2. MEXC:    "VENDER 0.107 SOL a mercado"   ($15.05)
```

**Por que sequencial?** Porque o bot utiliza estratégia Market Neutral (inventário duplo), onde já possui tanto USDT na exchange de compra quanto a moeda na exchange de venda. Se a venda falhar após a compra, o **Panic Revert** (Etapa 5) é acionado para reverter a operação.

**Cenário de Sucesso:** As duas ordens são executadas. O bot gastou $15 na Binance e recebeu $15.05 na MEXC. Lucro bruto: $0.05. Descontando as taxas (~$0.01 na Binance + ~$0.01 na MEXC), lucro líquido: ~$0.045.

---

### ETAPA 5 — O que acontece se uma perna falhar? (Panic Revert)

Se a compra na Binance deu certo mas a venda na MEXC falhou:

1. O bot espera **2 segundos** (para garantir que não é apenas atraso).
2. Consulta o saldo nas duas exchanges novamente.
3. Detecta: *"Tenho 0.107 SOL a mais na Binance que não deveria ter"*.
4. **Ação imediata:** Vende esses 0.107 SOL de volta na própria Binance.
5. Ativa o **Cooldown de 30s** para essa rota, evitando repetir o erro.
6. Registra a falha no log.

**Resultado:** Você perde apenas a taxa da compra + taxa da venda de emergência (~$0.01), mas seu capital está seguro.

---

## 3. Valor por Operação — $15 (Decisão Estratégica)

### Por que $15?

Com $272,63 divididos em 4 exchanges ($68,16 cada), cada exchange tem **$34,08 em USDT**. Isso permite executar **2 operações simultâneas de $15** em cada exchange, com margem de $4 de segurança. O valor de $15 é um excelente equilíbrio entre lucro por operação e flexibilidade de capital.

### Lucros Esperados
- **Lucro por operação (piso de 0.3%):** ~$0.045 (4,5 centavos)
- **Lucro médio real (histórico demo):** ~$0.50 (média de 3.4% de spread)

### Limites Mínimos das Exchanges

| Exchange | Limite Mínimo por Ordem |
|:---|:---|
| Binance | $5 |
| MEXC | $5 |
| Bitget | $5 |
| Kraken | $5 |

### Custos de Rebalanceamento (Transferência entre Exchanges)

| Rede | Taxa média de saque |
|:---|:---|
| **BEP-20 (BSC)** | **~$0.10** ✅ Recomendada |
| TRC-20 (Tron) | ~$1.00 |
| ERC-20 (Ethereum) | ~$2-5 |

### 3.1 Sistema de Rebalanceamento Inteligente (Semi-Automático)

O bot conta com um **sistema de monitoramento contínuo** para gerenciar os saldos de USDT de forma inteligente. O rebalanceamento (mover fundos entre exchanges) é feito **por você**, mas o bot faz todo o trabalho analítico:

1. **Monitoramento 24/7:** A cada 5 minutos, o bot checa o saldo real de todas as exchanges conectadas.
2. **Alertas no Dashboard:** Se uma exchange ficar com pouco USDT (<$10), ele emite um alerta visual sugerindo exatamente o que fazer. Exemplo:
   > ⚠️ *"Transferir $15 USDT da MEXC → Binance (rede BEP-20, taxa ~$0.10)"*
3. **Você executa:** Você faz o saque manualmente na exchange indicada, usando a rota mais barata (BEP-20).

#### Priorização Inteligente de Rotas
Para **reduzir a necessidade de saques manuais**, o bot possui uma lógica de priorização estendendo o tempo de duração dos seus saldos.
- Se a Binance estiver com o USDT acabando, o bot **dá prioridade a oportunidades que vendam na Binance** (pois a venda repõe o USDT lá).
- O bot não perde oportunidades lucrativas; se houverem duas oportunidades simultâneas similares, ele apenas executa primeiro aquela que ajuda a equilibrar o seu portfólio.


---

## 4. Configurações Atuais do Bot

| Parâmetro | Valor |
|:---|:---|
| Valor por operação | $15 |
| Spread mínimo (lucro) | 0.3% |
| Velocidade de detecção | 300ms |
| Moedas monitoradas | 20 |
| Exchanges conectadas | 15 |
| Modo atual | Demo |
| Estratégia | Espacial (Spread entre exchanges) |
| Persistência | systemd (24/7) |

---

## 5. Tabela de Taxas das Exchanges Suportadas

| Categoria | Exchanges | Taxa Taker |
|:---|:---|:---|
| Baixa Taxa (HFT Friendly) | MEXC, Bitget, Poloniex | 0.00% a 0.05% |
| Taxa Padrão | Binance, Bybit, KuCoin, OKX, Gate.io, LBank, WhiteBit, Bitrue | 0.098% a 0.10% |
| Alta Taxa (Base) | HTX, XT.com, DigiFinex, Kraken | 0.20% a 0.26% |

---

## 6. Ranking de Exchanges (Dados Históricos — Era 0.3%)

### Top Rotas entre as 4 Exchanges Selecionadas

| # | Rota (Compra → Venda) | Operações |
|:---|:---|:---|
| 1 | MEXC → Bitget | 53.325 |
| 2 | Bitget → MEXC | 24.523 |
| 3 | Binance → MEXC | 23.594 |
| 4 | MEXC → Kraken | 20.310 |
| 5 | Kraken → MEXC | 10.417 |
| 6 | MEXC → Binance | 10.295 |
| 7 | Binance → Bitget | 7.245 |
| 8 | Binance → Kraken | 4.147 |
| 9 | Bitget → Binance | 1.217 |
| 10 | Kraken → Binance | 713 |
| **Total entre as 4** | **155.801** |

### Conclusão
**MEXC** é o epicentro da maioria das rotas. **Bitget** é a segunda mais ativa. A **Kraken** adiciona ~35.500 operações extras, sendo a principal parceira da MEXC para rotas de alta lucratividade.

---

## 7. Projeção de Operações e Escalabilidade

### 7.1 Volume estimado com 4 exchanges (MEXC, Bitget, Binance, Kraken)

Dados extraídos do banco de dados (período de ~100 horas de operação contínua):

| Métrica | Valor |
|:---|:---|
| Total de operações na era 0.3% | 182.835 |
| Operações entre as 4 exchanges | 155.801 (85,2% do total) |
| **Operações/hora com 4 exchanges** | **~1.547/hora** |
| **Operações/dia com 4 exchanges** | **~37.120/dia** |

> **Expectativa realista para o Modo Real:**
>
> No demo, o bot tem saldo "infinito" e executa sem parar. No real, com $272,63 divididos em 4 exchanges, o inventário se esgota e exige rebalanceamento manual, além das ordens terem latência real. A estimativa é que o volume real seja **10-30%** do volume demo:
>
> | Cenário | % do demo | Operações/dia | Lucro/dia (piso 0.3%) |
> |:---|:---|:---|:---|
> | Demo (teórico) | 100% | 37.120 | $1.670 |
> | **Real otimista** | 30% | 11.136 | **~$501** |
> | **Real conservador** | 10% | 3.712 | **~$167** |
>
> Esses valores assumem que os spreads reais sejam compatíveis com os do demo. Na prática, os spreads podem ser menores por conta da concorrência com outros bots. **Recomendação:** encare os primeiros dias como período de teste, não como meta de lucro.

### 7.2 Escalando para 5 exchanges no futuro

| Cenário | Exchanges | Ops/dia (demo) | Capital necessário |
|:---|:---|:---|:---|
| **4 exchanges (atual)** | MEXC, Bitget, Binance, Kraken | **~37.120** | **$272,63** |
| 5 exchanges | + LBank | ~39.930 (+8%) | ~$341 (+$68) |

---

## 8. Plano de Operação Inicial — Modo Real ($272,63 em 4 Exchanges)

### 8.1 Exchanges selecionadas: MEXC, Bitget, Binance, Kraken

Essas 4 exchanges concentram **155.801 operações** (85,2% de todas as arbitragens lucrativas).

### 8.2 Criptomoedas para manter em estoque

As moedas mais arbitradas entre as 4 exchanges (dados cruzados):

| # | Moeda | Operações (4 exchanges) | Destaque |
|:---|:---|:---|:---|
| 1 | SOL | Alta em todas + líder na Kraken (9.370) | ⭐ Prioridade |
| 2 | DOT | 9.654 (3 exchanges) + 5.117 (Kraken) | ⭐ Prioridade |
| 3 | XRP | 8.447 (3 exchanges) + 4.537 (Kraken) | ⭐ Prioridade |
| 4 | LINK | 7.542 (3 exchanges) + 6.408 (Kraken) | ⭐ Forte na Kraken |

Todas têm preço acessível (não travam o capital como ETH a $3.400 ou BTC a $67.000).

### 8.3 Distribuição Exata do Capital

**Capital total: $272,63**
**Dividido em 4 exchanges: $68,16 por exchange**
**Cada exchange recebe: $34,08 em USDT + $34,08 em criptos**

#### MEXC ($68,16)
| Ativo | Valor | Como obter |
|:---|:---|:---|
| USDT | $34,08 | Depositar diretamente |
| SOL (~$140) | $8,52 (≈0.061 SOL) | Comprar na própria MEXC |
| DOT (~$4,50) | $8,52 (≈1.89 DOT) | Comprar na própria MEXC |
| XRP (~$2,30) | $8,52 (≈3.70 XRP) | Comprar na própria MEXC |
| LINK (~$18) | $8,52 (≈0.47 LINK) | Comprar na própria MEXC |

#### Bitget ($68,16)
| Ativo | Valor | Como obter |
|:---|:---|:---|
| USDT | $34,08 | Depositar diretamente |
| SOL | $8,52 (≈0.061 SOL) | Comprar na própria Bitget |
| DOT | $8,52 (≈1.89 DOT) | Comprar na própria Bitget |
| XRP | $8,52 (≈3.70 XRP) | Comprar na própria Bitget |
| LINK | $8,52 (≈0.47 LINK) | Comprar na própria Bitget |

#### Binance ($68,16)
| Ativo | Valor | Como obter |
|:---|:---|:---|
| USDT | $34,08 | Depositar diretamente |
| SOL | $8,52 (≈0.061 SOL) | Comprar na própria Binance |
| DOT | $8,52 (≈1.89 DOT) | Comprar na própria Binance |
| XRP | $8,52 (≈3.70 XRP) | Comprar na própria Binance |
| LINK | $8,52 (≈0.47 LINK) | Comprar na própria Binance |

#### Kraken ($68,16)
| Ativo | Valor | Como obter |
|:---|:---|:---|
| USDT | $34,08 | Depositar diretamente |
| SOL | $8,52 (≈0.061 SOL) | Comprar na própria Kraken |
| DOT | $8,52 (≈1.89 DOT) | Comprar na própria Kraken |
| XRP | $8,52 (≈3.70 XRP) | Comprar na própria Kraken |
| LINK | $8,52 (≈0.47 LINK) | Comprar na própria Kraken |

> **Nota sobre preços:** Os preços de cada moeda foram estimados para cálculo. No momento da compra real, os valores exatos serão diferentes. O importante é manter a proporção (~50% USDT, ~12.5% em cada uma das 4 criptos).

### 8.4 Resumo Visual

```
$272,63
├── MEXC:    $34,08 USDT + $8,52 SOL + $8,52 DOT + $8,52 XRP + $8,52 LINK
├── Bitget:  $34,08 USDT + $8,52 SOL + $8,52 DOT + $8,52 XRP + $8,52 LINK
├── Binance: $34,08 USDT + $8,52 SOL + $8,52 DOT + $8,52 XRP + $8,52 LINK
└── Kraken:  $34,08 USDT + $8,52 SOL + $8,52 DOT + $8,52 XRP + $8,52 LINK
```

### 8.5 Passo a Passo para Começar

1. Criar contas nas 4 exchanges (seção 9 abaixo)
2. Completar verificação de identidade (KYC) em cada uma
3. Gerar as API Keys (seção 9 abaixo)
4. Depositar $68,16 em USDT em cada exchange (usando rede BEP-20)
5. Em cada exchange, comprar ~$8,52 de SOL, DOT, XRP e LINK com o USDT
6. Inserir as API Keys no arquivo `.env` do servidor (seção 10 abaixo)
7. Alterar o bot para Modo Real
8. Monitorar as primeiras 24h de perto

---

## 9. Criação de Contas e Obtenção de API Keys

### 9.1 MEXC

**Criar a conta:**
1. Acesse [mexc.com](https://www.mexc.com)
2. Clique em **"Sign Up"** (Registrar)
3. Insira seu e-mail e crie uma senha forte
4. Confirme o e-mail de verificação
5. Acesse **"Identificação"** ou **"KYC"** no menu do perfil
6. Complete a verificação de identidade (documento + selfie)

**Gerar a API Key:**
1. Acesse o menu do perfil → **"Gerenciamento de API"** (ou "API Management")
2. Clique em **"Criar API"**
3. Dê um nome: `CryptoArb`
4. **PERMISSÕES IMPORTANTES — marque APENAS:**
   - ✅ **Leitura** (Read / View)
   - ✅ **Negociação Spot** (Spot Trading)
   - ❌ NÃO marque "Saque" (Withdraw) — isso protege seu dinheiro
5. Copie a **API Key** e o **API Secret** (o Secret só aparece UMA vez)
6. Guarde ambos em um local seguro

---

### 9.2 Bitget

**Criar a conta:**
1. Acesse [bitget.com](https://www.bitget.com)
2. Clique em **"Sign Up"**
3. Insira e-mail e senha
4. Confirme o e-mail
5. Vá em **"Verificação de Identidade"** no menu do perfil
6. Complete o KYC (documento + selfie)

**Gerar a API Key:**
1. Acesse o menu do perfil → **"Gerenciamento de API"**
2. Clique em **"Criar API"**
3. Nome: `CryptoArb`
4. Crie uma **Passphrase** (senha adicional) — **ANOTE-A**, será necessária!
5. **PERMISSÕES — marque APENAS:**
   - ✅ Leitura
   - ✅ Negociação Spot
   - ❌ NÃO marque Saque
6. Copie a **API Key**, o **API Secret** e lembre-se da **Passphrase**

> **Atenção:** A Bitget exige uma Passphrase. Ela será inserida no campo `BITGET_PASSPHRASE` do arquivo `.env`.

---

### 9.3 Binance

**Criar a conta:**
1. Acesse [binance.com](https://www.binance.com)
2. Clique em **"Registre-se"**
3. Insira e-mail e senha
4. Confirme o e-mail e ative a autenticação de 2 fatores (2FA)
5. Vá em **"Identificação"** no menu do perfil
6. Complete o KYC (documento + selfie)

**Gerar a API Key:**
1. Acesse o menu do perfil → **"Gerenciamento de API"**
2. Clique em **"Criar API"** → escolha **"API Gerada pelo Sistema"**
3. Nome: `CryptoArb`
4. **PERMISSÕES — marque APENAS:**
   - ✅ Leitura (Enable Reading)
   - ✅ Habilitar Spot & Margin Trading
   - ❌ NÃO habilite Saques (Enable Withdrawals)
5. **Restrição de IP (Recomendado):** Insira o IP do seu computador/servidor para segurança extra
6. Copie a **API Key** e o **API Secret**

---

### 9.4 Kraken

**Criar a conta:**
1. Acesse [kraken.com](https://www.kraken.com)
2. Clique em **"Create Account"** (Criar Conta)
3. Insira e-mail, nome de usuário e senha
4. Confirme o e-mail de ativação
5. Acesse **"Settings"** → **"Verification"** (Verificação)
6. Complete a verificação **Intermediate** (documento + selfie) — necessária para trading via API

**Gerar a API Key:**
1. Acesse **"Settings"** → **"API"** (ou acesse diretamente em kraken.com/u/security/api)
2. Clique em **"Create API Key"**
3. Nome: `CryptoArb`
4. **PERMISSÕES — marque APENAS:**
   - ✅ **Query Funds** (Consultar Saldos)
   - ✅ **Query Open Orders & Trades** (Consultar Ordens)
   - ✅ **Create & Modify Orders** (Criar Ordens)
   - ❌ NÃO marque "Withdraw Funds" (Sacar Fundos)
   - ❌ NÃO marque "Query Ledger Entries" (desnecessário)
5. Copie a **API Key** e o **Private Key** (equivalente ao Secret)

> **Nota:** Na Kraken, o "Secret" é chamado de "Private Key". Use-o no campo `KRAKEN_API_SECRET` do arquivo `.env`.

---

## 10. Inserção das API Keys na Plataforma

### 10.1 Localizar o arquivo .env

O arquivo de configuração está em:
```
/home/usuario/Documentos/Apps/Web_portfolio/projects/advanced_projects/crypto_tracker/server/.env
```

### 10.2 Editar o arquivo

Abra o arquivo `.env` e preencha os campos das 4 exchanges:

```env
# Binance
BINANCE_API_KEY=cole_aqui_sua_api_key_da_binance
BINANCE_API_SECRET=cole_aqui_seu_secret_da_binance

# MEXC
MEXC_API_KEY=cole_aqui_sua_api_key_da_mexc
MEXC_API_SECRET=cole_aqui_seu_secret_da_mexc

# Bitget
BITGET_API_KEY=cole_aqui_sua_api_key_da_bitget
BITGET_API_SECRET=cole_aqui_seu_secret_da_bitget
BITGET_PASSPHRASE=cole_aqui_sua_passphrase_da_bitget

# Kraken
KRAKEN_API_KEY=cole_aqui_sua_api_key_da_kraken
KRAKEN_API_SECRET=cole_aqui_seu_private_key_da_kraken
```

> **NUNCA compartilhe este arquivo com ninguém.** Ele contém as chaves de acesso às suas contas.

### 10.3 Reiniciar o servidor

Após salvar o `.env`, o servidor precisa ser reiniciado para carregar as novas chaves:

```bash
systemctl --user restart cryptoarb.service
```

### 10.4 Ativar o Modo Real

Após o reinício, acesse o Dashboard no navegador e alterne o bot de **Demo** para **Real**. Ou solicite que eu faça essa alteração por aqui.

### 10.5 Monitorar as primeiras operações

Nos primeiros minutos, acompanhe os logs para confirmar que tudo está funcionando:

```bash
tail -f /home/usuario/Documentos/Apps/Web_portfolio/projects/advanced_projects/crypto_tracker/server/real_trades.log
```

Este arquivo registrará cada operação real com:
- Preço esperado vs. preço executado
- Slippage (deslizamento)
- Taxas cobradas
- Lucro líquido

### 10.6 Checklist Final Antes de Operar

- [ ] Contas criadas nas 4 exchanges (MEXC, Bitget, Binance, Kraken)
- [ ] KYC concluído em todas
- [ ] API Keys geradas com permissão APENAS de Leitura + Spot Trading
- [ ] $68,16 depositados em cada exchange
- [ ] Criptos compradas (~$34 em SOL, DOT, XRP, LINK em cada)
- [ ] API Keys inseridas no arquivo `.env`
- [ ] Servidor reiniciado
- [ ] Bot alternado para Modo Real
- [ ] Monitoramento ativo nas primeiras 24h

---

## 11. Horários de Pico — Análise de Dados Reais

O mercado de criptomoedas opera **24 horas por dia, 7 dias por semana, 365 dias por ano**. Diferente do mercado de ações, as exchanges nunca fecham. O bot, rodando via systemd, captura todas as oportunidades automaticamente.

No entanto, existem horários com **muito mais volume e oportunidades** que outros. Abaixo estão os dados reais extraídos do bot (horário de Brasília):

### Operações por Hora do Dia

| Horário (BRT) | Operações | Lucro Médio | Nível |
|:---|:---|:---|:---|
| 07:00 | 10.310 | 1.61% | 🟡 Alto |
| 08:00 | 9.280 | 4.26% | 🟡 Alto |
| 09:00 | 53 | 0.78% | ⚪ Fraco |
| 10:00 | 233 | 5.08% | ⚪ Fraco (mas lucro alto) |
| 11:00 | 493 | 1.07% | ⚪ Fraco |
| 12:00 | 10.322 | 0.69% | 🟡 Alto |
| **13:00** | **21.824** | **3.18%** | **🔴 Pico** |
| 14:00 | 5.543 | 3.43% | 🟡 Alto |
| 15:00 | 1.083 | 0.69% | ⚪ Fraco |
| 16:00 | 6.740 | 1.54% | 🟡 Alto |
| **17:00** | **32.351** | **3.01%** | **🔴 Pico máximo** |
| **18:00** | **25.081** | **3.44%** | **🔴 Pico** |
| **19:00** | **25.502** | **3.48%** | **🔴 Pico** |
| **20:00** | **16.938** | **4.06%** | **🔴 Pico** |
| **21:00** | **15.341** | **4.04%** | **🔴 Pico** |
| 22:00 | 4.207 | 4.54% | 🟡 Médio (lucro mais alto!) |
| 23:00 | 29 | 3.67% | ⚪ Fraco |

### Conclusões

- **🔴 Janela de ouro: 17h–21h (BRT)** — Concentra ~115.000 operações (63% do total). Corresponde à abertura dos mercados asiáticos (5h–9h na Ásia), quando o volume de trading explode.
- **Segundo pico: 13h (BRT)** — Abertura da sessão europeia (horário de Londres).
- **Horário mais lucrativo por operação: 22h** — Menos volume, mas spreads maiores (média de 4.54%).
- **Horários fracos: 09h, 11h, 15h e 23h** — Pouquíssimas operações.

O bot roda 24/7, então captura todos esses picos automaticamente sem necessidade de intervenção manual.

## Como comprar Cryptos

Para realizar as compras na Bitget (e de forma muito parecida na Binance e MEXC), siga este caminho exato:

1. Entrando na Área de Negociação
No menu superior da Bitget (que aparece no seu print):

Passe o mouse em "Trade".
Clique em "Spot".
2. Escolhendo a Moeda
Dentro da tela de Spot:

No canto (geralmente à direita ou esquerda), haverá uma barra de busca com uma lupa.
Digite o nome da moeda, por exemplo: SOL.
Selecione o par SOL/USDT.
3. Executando a Compra (Rápida)
No painel de ordens (geralmente no centro ou embaixo do gráfico):

Certifique-se de que a aba "Buy" (Comprar) está selecionada.
Mude o tipo de ordem de "Limit" para "Market" (Mercado). Isso faz a compra ser instantânea pelo melhor preço atual.
No campo "Amount" ou "Total" (onde tem o símbolo do USDT), digite 12.5.
Clique no botão verde "Buy SOL".
Pronto! Você acabou de comprar $12.50 de Solana.

Lista de Busca para as outras:
Repita o mesmo processo buscando por:

SOL/USDT
XRP/USDT
DOT/USDT
LINK/USDT
ADA/USDT
POL/USDT (Se não achar POL, busque por MATIC/USDT)