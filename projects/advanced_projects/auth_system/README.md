# 🔐 AuthFlow — Sistema de Autenticação Completo

Aplicação frontend que implementa um sistema de autenticação moderno e completo, construída com **Vue.js 3** e **Vue Router 4** via CDN. Todo o estado é gerenciado com `Vue.reactive()` e persistido no `localStorage`.

---

## ✨ Funcionalidades

| Funcionalidade | Descrição |
|---|---|
| **Login** | Autenticação por e-mail e senha com validação em tempo real |
| **Cadastro** | Criação de conta com medidor de força de senha e validações |
| **Verificação de e-mail** | Código de 6 dígitos enviado ao e-mail (simulado na tela) |
| **OAuth simulado** | Login/cadastro via Google e GitHub (fluxo simulado com loading) |
| **2FA real (TOTP/RFC 6238)** | QR Code escaneável por qualquer app autenticador + código rotativo a cada 30s via HMAC-SHA1 |
| **Códigos de recuperação** | 8 códigos de uso único para acesso sem o app autenticador |
| **Recuperação de senha** | Redefinição via código enviado ao e-mail (simulado) |
| **Dashboard** | Painel com 3 abas: Visão Geral, Segurança e Perfil |
| **Gerenciamento de sessões** | Lista de sessões ativas com opção de encerramento individual ou total |
| **Edição de perfil** | Alteração de nome, avatar emoji e senha |
| **Tema claro/escuro** | Alternância de tema com persistência entre sessões |
| **Guarda de rotas** | Redirecionamento automático para login se não autenticado |

---

## 🧪 Contas de demonstração

| E-mail | Senha | Configuração |
|---|---|---|
| `ana@demo.com` | `Demo123!` | Conta verificada, **sem 2FA** |
| `carlos@demo.com` | `Secure456@` | Conta verificada, **com 2FA ativo** |

---

## 🗂️ Estrutura de arquivos

```
auth_system/
├── index.html   # Ponto de entrada — carrega CDNs (Vue, Vue Router, qrcodejs) e monta o app
├── app.js       # Lógica completa (dados, store, utilitários, componentes, views, router)
├── style.css    # Estilos (tema dark/light, glassmorphism, animações, responsivo)
└── README.md    # Esta documentação
```

---

## 🔄 Fluxos de autenticação

### Login padrão (sem 2FA)
1. Acesse `/login`
2. Informe e-mail e senha
3. Redirecionado para `/dashboard`

### Login com 2FA ativado
1. Acesse `/login` e informe as credenciais de `carlos@demo.com`
2. Redirecionado para `/2fa`
3. Insira o código do seu **app autenticador** ou o exibido no painel de simulação (atualiza a cada 30s)
4. Redirecionado para `/dashboard`

### Cadastro + verificação de e-mail
1. Acesse `/cadastro` e preencha o formulário
2. Redirecionado para `/verificar-email`
3. Insira o código exibido no painel "E-mail recebido"
4. Conta verificada e redirecionado para `/dashboard`

### Recuperação de senha
1. Acesse `/esqueci-senha` e informe o e-mail
2. O código é exibido na tela (simulação de e-mail)
3. Acesse `/redefinir-senha`, insira o código e escolha nova senha

### Ativação do 2FA (no dashboard)
1. Faça login e acesse `/dashboard` → aba **Segurança**
2. Ative o toggle "Ativar 2FA"
3. **Escaneie o QR Code real** com Google Authenticator, Authy, Bitwarden, etc.
4. Insira o código gerado pelo app para confirmar (ou use o código exibido no painel de simulação)
5. Salve os **8 códigos de recuperação** gerados
6. O 2FA estará ativo nas próximas tentativas de login

---

## 🛠️ Tecnologias utilizadas

- **[Vue.js 3](https://vuejs.org/)** — Framework JavaScript reativo (CDN)
- **[Vue Router 4](https://router.vuejs.org/)** — Roteamento client-side com hash history
- **[qrcodejs](https://github.com/davidshimjs/qrcodejs)** — Geração de QR Code real a partir de URI `otpauth://` (CDN)
- **`Vue.reactive()`** — Store global sem bibliotecas externas
- **`localStorage`** — Persistência de dados entre sessões
- **CSS Custom Properties** — Sistema de tema dark/light
- **Glassmorphism** — `backdrop-filter: blur` para efeitos de vidro
- **SHA-1 puro (RFC 3174)** — Implementado em JavaScript puro, sem dependências
- **HMAC-SHA1 (RFC 2104)** — Base criptográfica para o algoritmo TOTP
- **TOTP real (RFC 6238)** — Compatível com Google Authenticator, Authy e qualquer app TOTP padrão
- **Base32 (RFC 4648)** — Decodificador implementado em JS para leitura da chave secreta

---

## 📐 Componentes principais

| Componente | Descrição |
|---|---|
| `AppNavbar` | Barra de navegação fixa com botão de tema e voltar ao portfólio |
| `AppToast` | Notificação toast global com 4 tipos (success, error, info, warning) |
| `OAuthLoading` | Overlay de carregamento durante fluxo OAuth |
| `PasswordStrengthMeter` | Medidor visual de força de senha em 4 níveis |
| `CodeInputGroup` | Input de 6 dígitos com auto-avanço, backspace e suporte a paste |
| `QRCodeDisplay` | Renderiza QR Code real e escaneável via qrcodejs a partir de URI `otpauth://` |

---

## 🔐 Implementação TOTP real

### Como funciona

O algoritmo TOTP (Time-based One-Time Password) segue o padrão **RFC 6238** e é o mesmo utilizado por Google Authenticator, Authy, Bitwarden e afins. O fluxo completo está implementado em JavaScript puro, sem bibliotecas externas de criptografia:

```
Segredo (Base32)
      ↓  base32Decode()
  Bytes da chave
      ↓  + contador de tempo (floor(now / 30000))
  HMAC-SHA1()  ←── SHA-1 puro (RFC 3174) + HMAC (RFC 2104)
      ↓  truncamento dinâmico (RFC 6238, seção 5.3)
  Código de 6 dígitos (mod 10⁶)
```

### URI otpauth://

O QR Code codifica uma URI no formato padrão reconhecido por todos os apps:

```
otpauth://totp/AuthFlow:usuario@email.com?secret=BASE32SECRET&issuer=AuthFlow&algorithm=SHA1&digits=6&period=30
```

### Funções implementadas

| Função | RFC | Descrição |
|---|---|---|
| `sha1(buf)` | RFC 3174 | SHA-1 em JavaScript puro, opera sobre `Uint8Array` |
| `hmacSha1(key, data)` | RFC 2104 | HMAC sobre SHA-1, chave e dados como `Uint8Array` |
| `base32Decode(s)` | RFC 4648 | Decodifica string Base32 para `Uint8Array` |
| `calcularTOTP(segredo)` | RFC 6238 | Retorna o código de 6 dígitos válido para a janela atual de 30s |

### Apps autenticadores compatíveis

| App | Plataforma | Compatível |
|---|---|---|
| Google Authenticator | Android / iOS | ✅ |
| Authy | Android / iOS / Desktop | ✅ |
| Bitwarden | Android / iOS / Desktop | ✅ |
| Microsoft Authenticator | Android / iOS | ✅ |
| 1Password | Android / iOS / Desktop | ✅ |
| Qualquer app TOTP padrão | — | ✅ |

---

## 🔒 Segurança (contexto de demonstração)

> **Este é um projeto de demonstração frontend.** Algumas práticas abaixo existem apenas para fins didáticos e não devem ser replicadas em produção.

| Aspecto | Neste projeto (demo) | Em produção |
|---|---|---|
| **Senhas** | Texto simples no `localStorage` | Hash com bcrypt/argon2 no backend |
| **TOTP** | ✅ Algoritmo real RFC 6238 (HMAC-SHA1) | Igual — já é o padrão correto |
| **QR Code** | ✅ URI `otpauth://` real e escaneável | Igual — já é o padrão correto |
| **OAuth** | Fluxo simulado sem requisições reais | Authorization Code Flow com PKCE |
| **Sessões** | Gerenciadas no `localStorage` | JWT / cookies HttpOnly no servidor |
| **Lógica de auth** | Frontend | Deve estar inteiramente no backend |

---

## 🎨 Design

- **Paleta**: Fundo azul-escuro (`#080d1a`) com acento teal (`#0d9488`)
- **Tipografia**: Inter (Google Fonts)
- **Cards**: Glassmorphism com `border: 1px solid rgba(255,255,255,0.08)`
- **Animações**: `fadeUp`, `scaleIn`, `shake` (erro), `pulse-dot` (status online)
- **Responsivo**: Layout adaptado para telas a partir de 360px
