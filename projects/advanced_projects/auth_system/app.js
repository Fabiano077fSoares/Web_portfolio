'use strict';

/* ============================================================
   AUTHFLOW — SISTEMA DE AUTENTICAÇÃO COMPLETO
   Vue.js 3 + Vue Router 4 (CDN)

   Funcionalidades:
     • Login com e-mail/senha
     • Cadastro com verificação de e-mail (código 6 dígitos)
     • OAuth simulado (Google e GitHub)
     • Autenticação de dois fatores (2FA / TOTP simulado)
     • Recuperação de senha por código
     • Dashboard com abas: Visão Geral, Segurança, Perfil
     • Gerenciamento de sessões ativas
     • Tema claro / escuro
   ============================================================ */

/* ============================================================
   SEÇÃO 1: DADOS MOCK
   Usuários pré-cadastrados para demonstração
   ============================================================ */

const dadosUsuarios = [
  {
    id: 'u1',
    nome: 'Ana Silva',
    email: 'ana@demo.com',
    senha: 'Demo123!',
    avatar: '👩',
    verificado: true,
    doisFatores: false,
    segredo2FA: null,
    codigosRecuperacao: [],
    provedor: 'email',        // 'email' | 'google' | 'github'
    criadoEm: '2024-01-15T10:00:00Z',
    ultimoAcesso: '2024-03-20T14:30:00Z',
    sessoes: [
      {
        id: 's1',
        dispositivo: 'Chrome — Windows',
        icone: '🖥️',
        ip: '192.168.1.10',
        data: '2024-03-20T14:30:00Z',
        atual: false,
      },
      {
        id: 's2',
        dispositivo: 'Firefox — Ubuntu',
        icone: '🐧',
        ip: '187.35.22.10',
        data: '2024-03-18T09:15:00Z',
        atual: false,
      },
    ],
  },
  {
    id: 'u2',
    nome: 'Carlos Mendes',
    email: 'carlos@demo.com',
    senha: 'Secure456@',
    avatar: '👨',
    verificado: true,
    doisFatores: true,
    segredo2FA: 'JBSWYDPEHPK3PXPC',
    codigosRecuperacao: [
      { codigo: 'A1B2-C3D4', usado: false },
      { codigo: 'E5F6-G7H8', usado: false },
      { codigo: 'I9J0-K1L2', usado: false },
      { codigo: 'M3N4-O5P6', usado: false },
      { codigo: 'Q7R8-S9T0', usado: true  },
      { codigo: 'U1V2-W3X4', usado: false },
      { codigo: 'Y5Z6-A7B8', usado: false },
      { codigo: 'C9D0-E1F2', usado: false },
    ],
    provedor: 'email',
    criadoEm: '2024-02-01T08:00:00Z',
    ultimoAcesso: '2024-03-21T16:45:00Z',
    sessoes: [
      {
        id: 's3',
        dispositivo: 'Safari — macOS',
        icone: '🍎',
        ip: '200.145.88.55',
        data: '2024-03-21T16:45:00Z',
        atual: false,
      },
    ],
  },
];

/* ============================================================
   SEÇÃO 2: STORE GLOBAL
   Estado reativo compartilhado entre todos os componentes
   ============================================================ */

const store = Vue.reactive({
  // Preferência de tema
  tema: 'dark',

  // Usuário logado (null = não autenticado)
  usuarioAtual: null,

  // Lista de todos os usuários
  usuarios: dadosUsuarios.map(u => ({ ...u, sessoes: [...u.sessoes] })),

  // Notificação toast
  toast: null,

  // Estado de carregamento global (OAuth overlay)
  oauthCarregando: false,
  oauthProvedor: '',

  // ---- Fluxos temporários multi-etapa ----

  // Verificação de e-mail pós-cadastro
  emailPendente: null,
  codigoVerificacao: null,

  // 2FA durante o login
  usuarioPendente2FA: null,

  // Redefinição de senha
  emailReset: null,
  codigoReset: null,
});

/* ============================================================
   SEÇÃO 3: UTILITÁRIOS
   Funções auxiliares usadas em vários componentes
   ============================================================ */

/**
 * Formata uma data ISO em string legível (pt-BR)
 * @param {string} iso - String de data ISO
 */
function formatarData(iso) {
  if (!iso) return '—';
  return new Date(iso).toLocaleDateString('pt-BR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
}

/**
 * Calcula quantos dias se passaram desde uma data ISO
 * @param {string} iso
 */
function diasDesde(iso) {
  const diff = Date.now() - new Date(iso).getTime();
  return Math.floor(diff / (1000 * 60 * 60 * 24));
}

/**
 * Gera um ID aleatório único
 */
function gerarId() {
  return Math.random().toString(36).slice(2, 11) + Date.now().toString(36);
}

/**
 * Gera um código numérico de 6 dígitos (para e-mail / reset)
 */
function gerarCodigo6() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

/**
 * Gera 8 códigos de recuperação no formato XXXX-XXXX
 */
function gerarCodigosRecuperacao() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  return Array.from({ length: 8 }, () => {
    const bloco = () =>
      Array.from({ length: 4 }, () =>
        chars[Math.floor(Math.random() * chars.length)]
      ).join('');
    return { codigo: `${bloco()}-${bloco()}`, usado: false };
  });
}

/**
 * Valida formato de e-mail
 * @param {string} email
 */
function validarEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

/**
 * Avalia a força de uma senha (0–4)
 * @param {string} senha
 * @returns {{ nivel: number, rotulo: string }}
 */
function forcaSenha(senha) {
  if (!senha) return { nivel: 0, rotulo: '' };
  let score = 0;
  if (senha.length >= 8)  score++;
  if (senha.length >= 12) score++;
  if (/[A-Z]/.test(senha) && /[a-z]/.test(senha)) score++;
  if (/[0-9]/.test(senha)) score++;
  if (/[^A-Za-z0-9]/.test(senha)) score++;
  const nivel = Math.min(4, Math.max(1, Math.ceil(score / 1.25)));
  const rotulos = ['', 'Fraca', 'Média', 'Forte', 'Muito forte'];
  return { nivel, rotulo: rotulos[nivel] };
}

/**
 * Gera uma chave secreta 2FA no formato base32 simulado (16 chars)
 */
function gerarSegredo2FA() {
  const base32 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  return Array.from({ length: 16 }, () =>
    base32[Math.floor(Math.random() * base32.length)]
  ).join('');
}

/* ----------------------------------------------------------
   SHA-1 puro em JavaScript (RFC 3174)
   Necessário para HMAC-SHA1 / TOTP real
   ---------------------------------------------------------- */
function sha1(buf) {
  let h0 = 0x67452301, h1 = 0xEFCDAB89, h2 = 0x98BADCFE,
      h3 = 0x10325476, h4 = 0xC3D2E1F0;
  const len    = buf.length;
  const bitLen = len * 8;
  const padLen = ((len + 8) >> 6) * 64 + 64;
  const padded = new Uint8Array(padLen);
  padded.set(buf);
  padded[len] = 0x80;
  const dv = new DataView(padded.buffer);
  dv.setUint32(padLen - 4, bitLen >>> 0, false);
  dv.setUint32(padLen - 8, Math.floor(bitLen / 0x100000000), false);
  const rol = (n, s) => (n << s) | (n >>> (32 - s));
  for (let i = 0; i < padLen; i += 64) {
    const w = new Uint32Array(80);
    for (let j = 0; j < 16; j++) w[j] = dv.getUint32(i + j * 4, false);
    for (let j = 16; j < 80; j++) w[j] = rol(w[j-3] ^ w[j-8] ^ w[j-14] ^ w[j-16], 1);
    let a = h0, b = h1, c = h2, d = h3, e = h4;
    for (let j = 0; j < 80; j++) {
      let f, k;
      if      (j < 20) { f = (b & c) | (~b & d);           k = 0x5A827999; }
      else if (j < 40) { f = b ^ c ^ d;                    k = 0x6ED9EBA1; }
      else if (j < 60) { f = (b & c) | (b & d) | (c & d); k = 0x8F1BBCDC; }
      else             { f = b ^ c ^ d;                    k = 0xCA62C1D6; }
      const t = (rol(a, 5) + f + e + k + w[j]) | 0;
      e = d; d = c; c = rol(b, 30); b = a; a = t;
    }
    h0 = (h0 + a) | 0; h1 = (h1 + b) | 0; h2 = (h2 + c) | 0;
    h3 = (h3 + d) | 0; h4 = (h4 + e) | 0;
  }
  const out = new Uint8Array(20);
  const ov = new DataView(out.buffer);
  ov.setUint32(0, h0, false); ov.setUint32(4, h1, false);
  ov.setUint32(8, h2, false); ov.setUint32(12, h3, false);
  ov.setUint32(16, h4, false);
  return out;
}

/* ----------------------------------------------------------
   HMAC-SHA1 (RFC 2104)
   ---------------------------------------------------------- */
function hmacSha1(key, data) {
  const BL = 64;
  const k  = key.length > BL ? sha1(key) : new Uint8Array(key);
  const kp = new Uint8Array(BL);
  kp.set(k);
  const ipad  = kp.map(b => b ^ 0x36);
  const opad  = kp.map(b => b ^ 0x5C);
  const inner = new Uint8Array(BL + data.length);
  inner.set(ipad); inner.set(data, BL);
  const outer = new Uint8Array(BL + 20);
  outer.set(opad); outer.set(sha1(inner), BL);
  return sha1(outer);
}

/* ----------------------------------------------------------
   Decodificador Base32 (RFC 4648)
   ---------------------------------------------------------- */
function base32Decode(s) {
  const alpha = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567';
  s = s.toUpperCase().replace(/[^A-Z2-7]/g, '');
  let bits = 0, val = 0;
  const out = [];
  for (const c of s) {
    val = (val << 5) | alpha.indexOf(c);
    bits += 5;
    if (bits >= 8) { out.push((val >>> (bits - 8)) & 0xFF); bits -= 8; }
  }
  return new Uint8Array(out);
}

/**
 * TOTP real — RFC 6238 (HMAC-SHA1 + truncamento dinâmico)
 * Compatível com Google Authenticator, Authy e qualquer app TOTP padrão.
 * @param {string} segredo - Chave secreta em Base32
 * @returns {string} Código de 6 dígitos
 */
function calcularTOTP(segredo) {
  const key = base32Decode(segredo);
  const t   = Math.floor(Date.now() / 30000);
  const msg = new Uint8Array(8);
  const dv  = new DataView(msg.buffer);
  dv.setUint32(0, Math.floor(t / 0x100000000), false);
  dv.setUint32(4, t >>> 0, false);
  const hash = hmacSha1(key, msg);
  const off  = hash[19] & 0x0F;
  const code = (
    ((hash[off]     & 0x7F) << 24) |
    ((hash[off + 1] & 0xFF) << 16) |
    ((hash[off + 2] & 0xFF) <<  8) |
     (hash[off + 3] & 0xFF)
  ) % 1000000;
  return String(code).padStart(6, '0');
}

/**
 * Exibe uma notificação toast temporária
 * @param {string} mensagem
 * @param {'success'|'error'|'info'|'warning'} tipo
 */
function mostrarToast(mensagem, tipo = 'info') {
  store.toast = { mensagem, tipo };
  setTimeout(() => { store.toast = null; }, 3500);
}

/**
 * Persiste o estado do store no localStorage
 */
function salvarStorage() {
  const dados = {
    tema: store.tema,
    usuarioAtualId: store.usuarioAtual?.id ?? null,
    usuarios: store.usuarios,
  };
  localStorage.setItem('authflow_store', JSON.stringify(dados));
}

/**
 * Restaura o estado do store a partir do localStorage
 */
function carregarStorage() {
  try {
    const raw = localStorage.getItem('authflow_store');
    if (!raw) return;
    const dados = JSON.parse(raw);
    if (dados.tema) store.tema = dados.tema;
    if (dados.usuarios?.length) store.usuarios = dados.usuarios;
    if (dados.usuarioAtualId) {
      store.usuarioAtual =
        store.usuarios.find(u => u.id === dados.usuarioAtualId) ?? null;
    }
  } catch {
    // Ignora dados corrompidos
  }
}

/* ============================================================
   SEÇÃO 4: COMPONENTES REUTILIZÁVEIS
   ============================================================ */

/* ----------------------------------------------------------
   AppNavbar — Barra de navegação fixa com ações globais
   ---------------------------------------------------------- */
const AppNavbar = {
  name: 'AppNavbar',
  template: `
    <nav class="navbar">
      <div class="navbar-inner">
        <!-- Logo -->
        <router-link to="/" class="navbar-logo" style="text-decoration:none;">
          <div class="logo-icon">🔐</div>
          <span>AuthFlow</span>
        </router-link>

        <!-- Ações -->
        <div class="navbar-actions">
          <!-- Voltar ao portfólio -->
          <a href="../../beginner_projects/landing_page/index.html" class="back-btn">
            ← Portfólio
          </a>

          <!-- Botão de tema -->
          <button class="theme-btn" @click="alternarTema"
            :title="store.tema === 'dark' ? 'Ativar tema claro' : 'Ativar tema escuro'">
            {{ store.tema === 'dark' ? '☀️' : '🌙' }}
          </button>
        </div>
      </div>
    </nav>
  `,
  data() { return { store }; },
  methods: {
    alternarTema() {
      store.tema = store.tema === 'dark' ? 'light' : 'dark';
      document.body.className = store.tema;
      salvarStorage();
    },
  },
};

/* ----------------------------------------------------------
   AppToast — Notificação toast global
   ---------------------------------------------------------- */
const AppToast = {
  name: 'AppToast',
  template: `
    <div class="toast-container" v-if="store.toast">
      <div :class="['toast', 'toast-' + store.toast.tipo]">
        <span>{{ icone }}</span>
        <span>{{ store.toast.mensagem }}</span>
      </div>
    </div>
  `,
  data() { return { store }; },
  computed: {
    icone() {
      const map = { success: '✅', error: '❌', warning: '⚠️', info: 'ℹ️' };
      return map[store.toast?.tipo] ?? 'ℹ️';
    },
  },
};

/* ----------------------------------------------------------
   OAuthLoading — Overlay de carregamento do OAuth
   ---------------------------------------------------------- */
const OAuthLoading = {
  name: 'OAuthLoading',
  template: `
    <div class="oauth-loading" v-if="store.oauthCarregando">
      <div class="oauth-loading-logo">{{ logo }}</div>
      <div class="oauth-spinner"></div>
      <div class="oauth-loading-text">Conectando com {{ store.oauthProvedor }}...</div>
    </div>
  `,
  data() { return { store }; },
  computed: {
    logo() {
      return store.oauthProvedor === 'Google' ? '🌐' : '🐙';
    },
  },
};

/* ----------------------------------------------------------
   PasswordStrengthMeter — Medidor visual de força de senha
   ---------------------------------------------------------- */
const PasswordStrengthMeter = {
  name: 'PasswordStrengthMeter',
  props: { senha: { type: String, default: '' } },
  template: `
    <div class="password-strength" v-if="senha.length > 0">
      <div class="strength-bars">
        <div
          v-for="i in 4" :key="i"
          :class="['strength-bar', i <= forca.nivel ? 'active-' + forca.nivel : '']"
        ></div>
      </div>
      <span :class="['strength-label', 's' + forca.nivel]">{{ forca.rotulo }}</span>
    </div>
  `,
  computed: {
    forca() { return forcaSenha(this.senha); },
  },
};

/* ----------------------------------------------------------
   CodeInputGroup — Input de código numérico de 6 dígitos
   com auto-avanço de foco, backspace e paste
   ---------------------------------------------------------- */
const CodeInputGroup = {
  name: 'CodeInputGroup',
  props: {
    modelValue: { type: String, default: '' },
    disabled:   { type: Boolean, default: false },
    erro:       { type: String,  default: '' },
  },
  emits: ['update:modelValue', 'complete'],
  template: `
    <div>
      <div class="code-input-group">
        <input
          v-for="n in 6" :key="n - 1"
          :ref="el => { if (el) refs[n - 1] = el }"
          type="text"
          inputmode="numeric"
          maxlength="2"
          :class="['code-digit', { error: !!erro }]"
          :value="digitos[n - 1]"
          :disabled="disabled"
          autocomplete="one-time-code"
          @input="onInput(n - 1, $event)"
          @keydown="onKeydown(n - 1, $event)"
          @paste.prevent="onPaste($event)"
          @focus="$event.target.select()"
        />
      </div>
      <p v-if="erro" class="input-error">⚠️ {{ erro }}</p>
    </div>
  `,
  data() {
    return {
      digitos: ['', '', '', '', '', ''],
      refs: [],
    };
  },
  methods: {
    onInput(idx, e) {
      const val = e.target.value.replace(/\D/g, '');
      this.digitos[idx] = val ? val.slice(-1) : '';
      this.$emit('update:modelValue', this.digitos.join(''));
      if (val && idx < 5) this.refs[idx + 1]?.focus();
      if (this.digitos.every(d => d !== '')) {
        this.$emit('complete', this.digitos.join(''));
      }
    },
    onKeydown(idx, e) {
      if (e.key === 'Backspace' && !this.digitos[idx] && idx > 0) {
        this.digitos[idx - 1] = '';
        this.refs[idx - 1]?.focus();
        this.$emit('update:modelValue', this.digitos.join(''));
      } else if (e.key === 'ArrowLeft'  && idx > 0) this.refs[idx - 1]?.focus();
      else if (e.key === 'ArrowRight' && idx < 5) this.refs[idx + 1]?.focus();
    },
    onPaste(e) {
      const txt = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6);
      txt.split('').forEach((c, i) => { this.digitos[i] = c; });
      this.$emit('update:modelValue', this.digitos.join(''));
      this.refs[Math.min(txt.length, 5)]?.focus();
      if (txt.length === 6) this.$emit('complete', txt);
    },
    reset() {
      this.digitos = ['', '', '', '', '', ''];
      this.$emit('update:modelValue', '');
      this.$nextTick(() => this.refs[0]?.focus());
    },
  },
};

/* ----------------------------------------------------------
   QRCodeDisplay — QR Code real via qrcodejs (CDN)
   Gera um QR Code escaneável a partir de uma URI otpauth://
   ---------------------------------------------------------- */
const QRCodeDisplay = {
  name: 'QRCodeDisplay',
  props: {
    uri:     { type: String, required: true },
    segredo: { type: String, default: '' },
  },
  template: `
    <div class="qr-wrapper">
      <div ref="container" class="qr-container"></div>
      <div v-if="segredo" class="qr-secret">{{ segredo }}</div>
    </div>
  `,
  mounted() {
    this.$nextTick(() => this.renderizar());
  },
  watch: {
    uri() {
      this.$nextTick(() => this.renderizar());
    },
  },
  methods: {
    renderizar() {
      if (!this.$refs.container || !this.uri) return;
      // Limpa QR anterior
      this.$refs.container.innerHTML = '';
      // Gera QR real com qrcodejs (expõe global QRCode)
      // eslint-disable-next-line no-undef
      new QRCode(this.$refs.container, {
        text: this.uri,
        width: 168,
        height: 168,
        colorDark: '#000000',
        colorLight: '#ffffff',
        correctLevel: QRCode.CorrectLevel.M,
      });
    },
  },
};

/* ============================================================
   SEÇÃO 5: VIEWS (PÁGINAS)
   ============================================================ */

/* ----------------------------------------------------------
   LoginView — Tela de login com e-mail/senha e OAuth
   ---------------------------------------------------------- */
const LoginView = {
  name: 'LoginView',
  components: { CodeInputGroup, OAuthLoading },
  template: `
    <div>
      <OAuthLoading />
      <div class="auth-page">
        <div class="auth-container">
          <div class="auth-card">
            <div class="auth-header">
              <div class="auth-icon">🔐</div>
              <h1 class="auth-title">Bem-vindo de volta</h1>
              <p class="auth-subtitle">Acesse sua conta para continuar</p>
            </div>

            <form @submit.prevent="entrar" novalidate>
              <!-- E-mail -->
              <div class="form-group">
                <label class="form-label">E-mail</label>
                <div class="input-wrapper">
                  <span class="input-icon left">✉️</span>
                  <input
                    v-model.trim="email"
                    type="email"
                    class="form-input has-icon-left"
                    :class="{ error: erros.email }"
                    placeholder="seu@email.com"
                    autocomplete="email"
                    @blur="validarCampoEmail"
                  />
                </div>
                <p v-if="erros.email" class="input-error">⚠️ {{ erros.email }}</p>
              </div>

              <!-- Senha -->
              <div class="form-group">
                <label class="form-label">Senha</label>
                <div class="input-wrapper">
                  <span class="input-icon left">🔑</span>
                  <input
                    v-model="senha"
                    :type="mostrarSenha ? 'text' : 'password'"
                    class="form-input has-icon-left has-icon-right"
                    :class="{ error: erros.senha }"
                    placeholder="Sua senha"
                    autocomplete="current-password"
                  />
                  <span class="input-icon right" @click="mostrarSenha = !mostrarSenha">
                    {{ mostrarSenha ? '🙈' : '👁️' }}
                  </span>
                </div>
                <p v-if="erros.senha" class="input-error">⚠️ {{ erros.senha }}</p>
                <router-link to="/esqueci-senha" class="forgot-link">Esqueceu a senha?</router-link>
              </div>

              <!-- Botão entrar -->
              <button
                type="submit"
                class="btn btn-primary"
                :disabled="carregando"
                style="margin-top:0.5rem;"
              >
                <span v-if="carregando" class="btn-spinner"></span>
                <span>{{ carregando ? 'Entrando…' : 'Entrar' }}</span>
              </button>
            </form>

            <!-- Divisor OAuth -->
            <div class="auth-divider">ou continue com</div>

            <div class="oauth-buttons">
              <button class="oauth-btn" @click="loginOAuth('Google')" :disabled="carregando">
                <span class="oauth-logo">🌐</span>
                Entrar com Google
              </button>
              <button class="oauth-btn" @click="loginOAuth('GitHub')" :disabled="carregando">
                <span class="oauth-logo">🐙</span>
                Entrar com GitHub
              </button>
            </div>

            <!-- Criar conta -->
            <p class="auth-footer">
              Não tem conta?
              <router-link to="/cadastro">Cadastre-se grátis</router-link>
            </p>

            <!-- Contas de demonstração -->
            <div style="margin-top:1.25rem; padding:0.85rem; background:var(--bg-elevated); border:1px solid var(--border); border-radius:var(--radius-sm); font-size:0.8rem; color:var(--text-3);">
              <strong style="color:var(--text-2); display:block; margin-bottom:0.4rem;">🧪 Contas de demonstração</strong>
              <div style="margin-bottom:0.25rem;">
                <span style="color:var(--text);">ana@demo.com</span> — <code>Demo123!</code> (sem 2FA)
              </div>
              <div>
                <span style="color:var(--text);">carlos@demo.com</span> — <code>Secure456@</code> (com 2FA)
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  `,
  data() {
    return {
      store,
      email: '',
      senha: '',
      mostrarSenha: false,
      carregando: false,
      erros: { email: '', senha: '' },
    };
  },
  methods: {
    validarCampoEmail() {
      this.erros.email =
        this.email && !validarEmail(this.email)
          ? 'Informe um e-mail válido.'
          : '';
    },
    async entrar() {
      this.erros = { email: '', senha: '' };

      if (!this.email) { this.erros.email = 'O e-mail é obrigatório.'; return; }
      if (!validarEmail(this.email)) { this.erros.email = 'Informe um e-mail válido.'; return; }
      if (!this.senha) { this.erros.senha = 'A senha é obrigatória.'; return; }

      this.carregando = true;
      await new Promise(r => setTimeout(r, 700));

      const usuario = store.usuarios.find(
        u => u.email.toLowerCase() === this.email.toLowerCase() && u.senha === this.senha
      );

      this.carregando = false;

      if (!usuario) {
        this.erros.senha = 'E-mail ou senha incorretos.';
        return;
      }

      if (!usuario.verificado) {
        store.emailPendente = usuario.email;
        store.codigoVerificacao = gerarCodigo6();
        mostrarToast('Verifique seu e-mail antes de entrar.', 'warning');
        this.$router.push('/verificar-email');
        return;
      }

      if (usuario.doisFatores) {
        store.usuarioPendente2FA = usuario;
        this.$router.push('/2fa');
        return;
      }

      this.iniciarSessao(usuario);
    },

    iniciarSessao(usuario) {
      const sessao = {
        id: gerarId(),
        dispositivo: 'Navegador Web — ' + (navigator.userAgentData?.platform || navigator.userAgent.split('(')[1]?.split(')')[0]?.split(';')[0]?.trim() || 'Desconhecido'),
        icone: '🌐',
        ip: '127.0.0.1',
        data: new Date().toISOString(),
        atual: true,
      };

      // Marca sessão anterior como não-atual
      usuario.sessoes.forEach(s => { s.atual = false; });
      usuario.sessoes.unshift(sessao);
      // Mantém no máximo 5 sessões
      if (usuario.sessoes.length > 5) usuario.sessoes.pop();

      usuario.ultimoAcesso = sessao.data;
      store.usuarioAtual = usuario;
      salvarStorage();
      mostrarToast(`Bem-vindo, ${usuario.nome}! 👋`, 'success');
      this.$router.push('/dashboard');
    },

    async loginOAuth(provedor) {
      store.oauthCarregando = true;
      store.oauthProvedor = provedor;

      await new Promise(r => setTimeout(r, 1800));

      // Simula dados do provedor OAuth
      const nomes   = { Google: 'Usuário Google', GitHub: 'Dev GitHub' };
      const avatares = { Google: '🌐', GitHub: '🐙' };
      const emailMock = `usuario_${provedor.toLowerCase()}@oauth.demo`;

      let usuario = store.usuarios.find(u => u.email === emailMock);

      if (!usuario) {
        usuario = {
          id: gerarId(),
          nome: nomes[provedor],
          email: emailMock,
          senha: '',
          avatar: avatares[provedor],
          verificado: true,
          doisFatores: false,
          segredo2FA: null,
          codigosRecuperacao: [],
          provedor: provedor.toLowerCase(),
          criadoEm: new Date().toISOString(),
          ultimoAcesso: new Date().toISOString(),
          sessoes: [],
        };
        store.usuarios.push(usuario);
      }

      store.oauthCarregando = false;
      this.iniciarSessao(usuario);
    },
  },
};

/* ----------------------------------------------------------
   RegisterView — Tela de cadastro de nova conta
   ---------------------------------------------------------- */
const RegisterView = {
  name: 'RegisterView',
  components: { PasswordStrengthMeter, OAuthLoading },
  template: `
    <div>
      <OAuthLoading />
      <div class="auth-page">
        <div class="auth-container">
          <div class="auth-card">
            <div class="auth-header">
              <div class="auth-icon">✨</div>
              <h1 class="auth-title">Criar sua conta</h1>
              <p class="auth-subtitle">É gratuito e leva menos de 1 minuto</p>
            </div>

            <form @submit.prevent="cadastrar" novalidate>
              <!-- Nome -->
              <div class="form-group">
                <label class="form-label">Nome completo</label>
                <div class="input-wrapper">
                  <span class="input-icon left">👤</span>
                  <input
                    v-model.trim="nome"
                    type="text"
                    class="form-input has-icon-left"
                    :class="{ error: erros.nome }"
                    placeholder="Seu nome"
                    autocomplete="name"
                  />
                </div>
                <p v-if="erros.nome" class="input-error">⚠️ {{ erros.nome }}</p>
              </div>

              <!-- E-mail -->
              <div class="form-group">
                <label class="form-label">E-mail</label>
                <div class="input-wrapper">
                  <span class="input-icon left">✉️</span>
                  <input
                    v-model.trim="email"
                    type="email"
                    class="form-input has-icon-left"
                    :class="{ error: erros.email }"
                    placeholder="seu@email.com"
                    autocomplete="email"
                  />
                </div>
                <p v-if="erros.email" class="input-error">⚠️ {{ erros.email }}</p>
              </div>

              <!-- Senha -->
              <div class="form-group">
                <label class="form-label">Senha</label>
                <div class="input-wrapper">
                  <span class="input-icon left">🔑</span>
                  <input
                    v-model="senha"
                    :type="mostrarSenha ? 'text' : 'password'"
                    class="form-input has-icon-left has-icon-right"
                    :class="{ error: erros.senha }"
                    placeholder="Mín. 8 caracteres"
                    autocomplete="new-password"
                  />
                  <span class="input-icon right" @click="mostrarSenha = !mostrarSenha">
                    {{ mostrarSenha ? '🙈' : '👁️' }}
                  </span>
                </div>
                <PasswordStrengthMeter :senha="senha" />
                <p v-if="erros.senha" class="input-error">⚠️ {{ erros.senha }}</p>
              </div>

              <!-- Confirmar senha -->
              <div class="form-group">
                <label class="form-label">Confirmar senha</label>
                <div class="input-wrapper">
                  <span class="input-icon left">🔒</span>
                  <input
                    v-model="confirmarSenha"
                    :type="mostrarSenha ? 'text' : 'password'"
                    class="form-input has-icon-left"
                    :class="{ error: erros.confirmarSenha }"
                    placeholder="Repita a senha"
                    autocomplete="new-password"
                  />
                </div>
                <p v-if="erros.confirmarSenha" class="input-error">⚠️ {{ erros.confirmarSenha }}</p>
              </div>

              <!-- Termos -->
              <div class="form-group">
                <label class="form-check">
                  <input type="checkbox" v-model="aceitouTermos" />
                  Aceito os <a href="#" @click.prevent>termos de uso</a> e a
                  <a href="#" @click.prevent>política de privacidade</a>
                </label>
                <p v-if="erros.termos" class="input-error">⚠️ {{ erros.termos }}</p>
              </div>

              <!-- Botão cadastrar -->
              <button
                type="submit"
                class="btn btn-primary"
                :disabled="carregando"
              >
                <span v-if="carregando" class="btn-spinner"></span>
                <span>{{ carregando ? 'Criando conta…' : 'Criar conta' }}</span>
              </button>
            </form>

            <!-- Divisor -->
            <div class="auth-divider">ou cadastre-se com</div>

            <div class="oauth-buttons">
              <button class="oauth-btn" @click="oauthCadastrar('Google')" :disabled="carregando">
                <span class="oauth-logo">🌐</span>
                Continuar com Google
              </button>
              <button class="oauth-btn" @click="oauthCadastrar('GitHub')" :disabled="carregando">
                <span class="oauth-logo">🐙</span>
                Continuar com GitHub
              </button>
            </div>

            <p class="auth-footer">
              Já tem conta? <router-link to="/login">Entrar</router-link>
            </p>
          </div>
        </div>
      </div>
    </div>
  `,
  data() {
    return {
      store,
      nome: '', email: '', senha: '', confirmarSenha: '',
      mostrarSenha: false, aceitouTermos: false, carregando: false,
      erros: {},
    };
  },
  methods: {
    async cadastrar() {
      this.erros = {};

      if (!this.nome || this.nome.length < 2) {
        this.erros.nome = 'Informe seu nome completo.'; return;
      }
      if (!this.email || !validarEmail(this.email)) {
        this.erros.email = 'Informe um e-mail válido.'; return;
      }
      if (store.usuarios.find(u => u.email.toLowerCase() === this.email.toLowerCase())) {
        this.erros.email = 'Este e-mail já está cadastrado.'; return;
      }
      if (!this.senha || this.senha.length < 8) {
        this.erros.senha = 'A senha deve ter pelo menos 8 caracteres.'; return;
      }
      if (forcaSenha(this.senha).nivel < 2) {
        this.erros.senha = 'Escolha uma senha mais forte.'; return;
      }
      if (this.senha !== this.confirmarSenha) {
        this.erros.confirmarSenha = 'As senhas não coincidem.'; return;
      }
      if (!this.aceitouTermos) {
        this.erros.termos = 'Aceite os termos para continuar.'; return;
      }

      this.carregando = true;
      await new Promise(r => setTimeout(r, 800));

      const novoUsuario = {
        id: gerarId(),
        nome: this.nome,
        email: this.email,
        senha: this.senha,
        avatar: '🙂',
        verificado: false,
        doisFatores: false,
        segredo2FA: null,
        codigosRecuperacao: [],
        provedor: 'email',
        criadoEm: new Date().toISOString(),
        ultimoAcesso: new Date().toISOString(),
        sessoes: [],
      };

      store.usuarios.push(novoUsuario);
      store.emailPendente = this.email;
      store.codigoVerificacao = gerarCodigo6();

      this.carregando = false;
      salvarStorage();
      mostrarToast('Conta criada! Verifique seu e-mail.', 'success');
      this.$router.push('/verificar-email');
    },

    async oauthCadastrar(provedor) {
      store.oauthCarregando = true;
      store.oauthProvedor = provedor;
      await new Promise(r => setTimeout(r, 1800));

      const emailMock = `usuario_${provedor.toLowerCase()}@oauth.demo`;
      let usuario = store.usuarios.find(u => u.email === emailMock);

      if (!usuario) {
        const avatares = { Google: '🌐', GitHub: '🐙' };
        usuario = {
          id: gerarId(),
          nome: `Usuário ${provedor}`,
          email: emailMock,
          senha: '',
          avatar: avatares[provedor],
          verificado: true,
          doisFatores: false,
          segredo2FA: null,
          codigosRecuperacao: [],
          provedor: provedor.toLowerCase(),
          criadoEm: new Date().toISOString(),
          ultimoAcesso: new Date().toISOString(),
          sessoes: [],
        };
        store.usuarios.push(usuario);
      }

      store.oauthCarregando = false;

      const sessao = {
        id: gerarId(),
        dispositivo: 'Navegador Web',
        icone: '🌐',
        ip: '127.0.0.1',
        data: new Date().toISOString(),
        atual: true,
      };
      usuario.sessoes.unshift(sessao);
      store.usuarioAtual = usuario;
      salvarStorage();
      mostrarToast(`Bem-vindo, ${usuario.nome}! 👋`, 'success');
      this.$router.push('/dashboard');
    },
  },
};

/* ----------------------------------------------------------
   EmailVerificationView — Verificação de e-mail por código
   ---------------------------------------------------------- */
const EmailVerificationView = {
  name: 'EmailVerificationView',
  components: { CodeInputGroup },
  template: `
    <div class="auth-page">
      <div class="auth-container">
        <div class="auth-card">
          <div class="auth-header">
            <div class="auth-icon">📧</div>
            <h1 class="auth-title">Verifique seu e-mail</h1>
            <p class="auth-subtitle">
              Enviamos um código de 6 dígitos para<br>
              <strong>{{ store.emailPendente }}</strong>
            </p>
          </div>

          <!-- Painel simulando e-mail recebido -->
          <div class="preview-panel">
            <div class="preview-panel-label">📬 Simulação de e-mail recebido</div>
            <div class="preview-code">{{ store.codigoVerificacao }}</div>
            <div style="font-size:0.78rem; color:var(--text-3); margin-top:0.35rem;">
              Válido por 10 minutos
            </div>
          </div>

          <CodeInputGroup
            ref="codeInput"
            v-model="codigo"
            :erro="erro"
            @complete="verificar"
          />

          <button
            class="btn btn-primary"
            :disabled="carregando || codigo.length < 6"
            @click="verificar(codigo)"
          >
            <span v-if="carregando" class="btn-spinner"></span>
            <span>{{ carregando ? 'Verificando…' : 'Verificar e-mail' }}</span>
          </button>

          <!-- Reenviar -->
          <p style="text-align:center; margin-top:1rem; font-size:0.875rem; color:var(--text-2);">
            Não recebeu?
            <a href="#" @click.prevent="reenviar" style="color:var(--primary); font-weight:500;">
              Reenviar código
            </a>
          </p>
        </div>
      </div>
    </div>
  `,
  data() {
    return {
      store,
      codigo: '',
      erro: '',
      carregando: false,
    };
  },
  mounted() {
    if (!store.emailPendente) this.$router.push('/login');
  },
  methods: {
    async verificar(cod) {
      const c = cod ?? this.codigo;
      if (c.length < 6) return;

      this.erro = '';
      this.carregando = true;
      await new Promise(r => setTimeout(r, 600));

      if (c !== store.codigoVerificacao) {
        this.erro = 'Código inválido. Tente novamente.';
        this.$refs.codeInput?.reset();
        this.carregando = false;
        return;
      }

      // Marca usuário como verificado
      const usuario = store.usuarios.find(u => u.email === store.emailPendente);
      if (usuario) {
        usuario.verificado = true;
        const sessao = {
          id: gerarId(),
          dispositivo: 'Navegador Web',
          icone: '🌐',
          ip: '127.0.0.1',
          data: new Date().toISOString(),
          atual: true,
        };
        usuario.sessoes.unshift(sessao);
        usuario.ultimoAcesso = sessao.data;
        store.usuarioAtual = usuario;
      }

      store.emailPendente = null;
      store.codigoVerificacao = null;

      this.carregando = false;
      salvarStorage();
      mostrarToast('E-mail verificado com sucesso! 🎉', 'success');
      this.$router.push('/dashboard');
    },

    reenviar() {
      store.codigoVerificacao = gerarCodigo6();
      mostrarToast('Novo código enviado para seu e-mail.', 'info');
    },
  },
};

/* ----------------------------------------------------------
   TwoFactorLoginView — Verificação 2FA durante o login
   ---------------------------------------------------------- */
const TwoFactorLoginView = {
  name: 'TwoFactorLoginView',
  components: { CodeInputGroup },
  template: `
    <div class="auth-page">
      <div class="auth-container">
        <div class="auth-card">
          <div class="auth-header">
            <div class="auth-icon">🔒</div>
            <h1 class="auth-title">Autenticação de dois fatores</h1>
            <p class="auth-subtitle">
              Abra seu aplicativo autenticador e insira<br>o código de 6 dígitos.
            </p>
          </div>

          <!-- Painel simulando app autenticador -->
          <div class="preview-panel">
            <div class="preview-panel-label">📱 Simulação — App Autenticador</div>
            <div class="preview-code" style="letter-spacing:0.25em;">{{ codigoAtual }}</div>
            <div class="preview-timer">
              <span>{{ countdown }}s</span>
              <div class="timer-bar-track">
                <div class="timer-bar-fill" :style="{ width: (countdown / 30 * 100) + '%' }"></div>
              </div>
            </div>
          </div>

          <CodeInputGroup
            ref="codeInput"
            v-model="codigo"
            :erro="erro"
            @complete="verificar"
          />

          <button
            class="btn btn-primary"
            :disabled="carregando || codigo.length < 6"
            @click="verificar(codigo)"
          >
            <span v-if="carregando" class="btn-spinner"></span>
            <span>{{ carregando ? 'Verificando…' : 'Confirmar' }}</span>
          </button>

          <!-- Código de recuperação -->
          <p style="text-align:center; margin-top:1rem; font-size:0.875rem; color:var(--text-2);">
            Sem acesso ao app?
            <a href="#" @click.prevent="modoRecuperacao = !modoRecuperacao" style="color:var(--primary); font-weight:500;">
              Usar código de recuperação
            </a>
          </p>

          <!-- Input de código de recuperação -->
          <div v-if="modoRecuperacao" style="margin-top:0.75rem;">
            <div class="input-wrapper">
              <input
                v-model.trim="codigoRecuperacao"
                type="text"
                class="form-input"
                placeholder="XXXX-XXXX"
                style="text-transform:uppercase; letter-spacing:0.1em;"
                maxlength="9"
              />
            </div>
            <p v-if="erroRecuperacao" class="input-error">⚠️ {{ erroRecuperacao }}</p>
            <button
              class="btn btn-secondary"
              style="margin-top:0.5rem;"
              @click="usarCodigoRecuperacao"
              :disabled="carregando || codigoRecuperacao.length < 9"
            >
              Entrar com código de recuperação
            </button>
          </div>

          <!-- Voltar -->
          <div style="text-align:center; margin-top:1rem;">
            <router-link to="/login" style="font-size:0.875rem; color:var(--text-3);">
              ← Voltar ao login
            </router-link>
          </div>
        </div>
      </div>
    </div>
  `,
  data() {
    return {
      store,
      codigo: '',
      erro: '',
      carregando: false,
      codigoAtual: '',
      countdown: 30,
      modoRecuperacao: false,
      codigoRecuperacao: '',
      erroRecuperacao: '',
      intervalo: null,
    };
  },
  mounted() {
    if (!store.usuarioPendente2FA) { this.$router.push('/login'); return; }
    this.atualizarCodigo();
    this.intervalo = setInterval(() => this.atualizarCodigo(), 1000);
  },
  beforeUnmount() {
    clearInterval(this.intervalo);
  },
  methods: {
    atualizarCodigo() {
      const usuario = store.usuarioPendente2FA;
      if (usuario?.segredo2FA) {
        this.codigoAtual = calcularTOTP(usuario.segredo2FA);
      }
      this.countdown = 30 - (Math.floor(Date.now() / 1000) % 30);
    },

    async verificar(cod) {
      const c = cod ?? this.codigo;
      if (c.length < 6) return;

      this.erro = '';
      this.carregando = true;
      await new Promise(r => setTimeout(r, 500));

      const usuario = store.usuarioPendente2FA;
      const esperado = calcularTOTP(usuario.segredo2FA);

      if (c !== esperado) {
        this.erro = 'Código inválido. Verifique o app autenticador.';
        this.$refs.codeInput?.reset();
        this.carregando = false;
        return;
      }

      this.finalizarLogin(usuario);
    },

    usarCodigoRecuperacao() {
      this.erroRecuperacao = '';
      const usuario = store.usuarioPendente2FA;
      const normalizado = this.codigoRecuperacao.toUpperCase().trim();

      const entrada = usuario.codigosRecuperacao.find(
        c => c.codigo === normalizado && !c.usado
      );

      if (!entrada) {
        this.erroRecuperacao = 'Código inválido ou já utilizado.';
        return;
      }

      entrada.usado = true;
      mostrarToast('Código de recuperação utilizado.', 'warning');
      this.finalizarLogin(usuario);
    },

    finalizarLogin(usuario) {
      const sessao = {
        id: gerarId(),
        dispositivo: 'Navegador Web',
        icone: '🌐',
        ip: '127.0.0.1',
        data: new Date().toISOString(),
        atual: true,
      };
      usuario.sessoes.forEach(s => { s.atual = false; });
      usuario.sessoes.unshift(sessao);
      if (usuario.sessoes.length > 5) usuario.sessoes.pop();
      usuario.ultimoAcesso = sessao.data;

      store.usuarioPendente2FA = null;
      store.usuarioAtual = usuario;
      this.carregando = false;
      salvarStorage();
      mostrarToast(`Bem-vindo, ${usuario.nome}! 🔐`, 'success');
      this.$router.push('/dashboard');
    },
  },
};

/* ----------------------------------------------------------
   ForgotPasswordView — Solicitar redefinição de senha
   ---------------------------------------------------------- */
const ForgotPasswordView = {
  name: 'ForgotPasswordView',
  template: `
    <div class="auth-page">
      <div class="auth-container">
        <div class="auth-card">

          <!-- Estado: formulário -->
          <template v-if="!enviado">
            <div class="auth-header">
              <div class="auth-icon">🗝️</div>
              <h1 class="auth-title">Recuperar senha</h1>
              <p class="auth-subtitle">
                Informe seu e-mail e enviaremos um código para redefinir sua senha.
              </p>
            </div>

            <form @submit.prevent="enviar" novalidate>
              <div class="form-group">
                <label class="form-label">E-mail cadastrado</label>
                <div class="input-wrapper">
                  <span class="input-icon left">✉️</span>
                  <input
                    v-model.trim="email"
                    type="email"
                    class="form-input has-icon-left"
                    :class="{ error: erro }"
                    placeholder="seu@email.com"
                    autocomplete="email"
                  />
                </div>
                <p v-if="erro" class="input-error">⚠️ {{ erro }}</p>
              </div>

              <button type="submit" class="btn btn-primary" :disabled="carregando">
                <span v-if="carregando" class="btn-spinner"></span>
                <span>{{ carregando ? 'Enviando…' : 'Enviar código' }}</span>
              </button>
            </form>
          </template>

          <!-- Estado: código enviado -->
          <template v-else>
            <div class="success-msg">
              <span class="success-icon-large">📬</span>
              <h1 class="auth-title">Código enviado!</h1>
              <p class="auth-subtitle" style="margin-top:0.5rem;">
                Verifique seu e-mail <strong>{{ email }}</strong>
              </p>
            </div>

            <div class="preview-panel" style="margin-top:1rem;">
              <div class="preview-panel-label">📬 Simulação de e-mail recebido</div>
              <div class="preview-code">{{ store.codigoReset }}</div>
            </div>

            <router-link to="/redefinir-senha" class="btn btn-primary" style="display:flex; margin-top:1rem; text-decoration:none;">
              Continuar e redefinir senha →
            </router-link>
          </template>

          <div style="text-align:center; margin-top:1.25rem;">
            <router-link to="/login" style="font-size:0.875rem; color:var(--text-3);">
              ← Voltar ao login
            </router-link>
          </div>
        </div>
      </div>
    </div>
  `,
  data() {
    return {
      store,
      email: '',
      erro: '',
      carregando: false,
      enviado: false,
    };
  },
  methods: {
    async enviar() {
      this.erro = '';
      if (!this.email || !validarEmail(this.email)) {
        this.erro = 'Informe um e-mail válido.'; return;
      }

      this.carregando = true;
      await new Promise(r => setTimeout(r, 800));

      const usuario = store.usuarios.find(
        u => u.email.toLowerCase() === this.email.toLowerCase()
      );

      // Por segurança, não revelamos se o e-mail existe ou não
      store.emailReset = this.email;
      store.codigoReset = usuario ? gerarCodigo6() : gerarCodigo6();

      this.carregando = false;
      this.enviado = true;
    },
  },
};

/* ----------------------------------------------------------
   ResetPasswordView — Redefinir senha com código recebido
   ---------------------------------------------------------- */
const ResetPasswordView = {
  name: 'ResetPasswordView',
  components: { CodeInputGroup, PasswordStrengthMeter },
  template: `
    <div class="auth-page">
      <div class="auth-container">
        <div class="auth-card">

          <!-- Sucesso -->
          <template v-if="sucesso">
            <div class="success-msg">
              <span class="success-icon-large">✅</span>
              <h1 class="auth-title">Senha redefinida!</h1>
              <p class="auth-subtitle" style="margin-top:0.5rem;">
                Sua senha foi alterada com sucesso.
              </p>
            </div>
            <router-link to="/login" class="btn btn-primary"
              style="display:flex; margin-top:1.5rem; text-decoration:none;">
              Ir para o login
            </router-link>
          </template>

          <!-- Formulário -->
          <template v-else>
            <div class="auth-header">
              <div class="auth-icon">🔑</div>
              <h1 class="auth-title">Nova senha</h1>
              <p class="auth-subtitle">Insira o código recebido e escolha uma nova senha.</p>
            </div>

            <form @submit.prevent="redefinir" novalidate>
              <!-- Código -->
              <div class="form-group">
                <label class="form-label" style="text-align:center; display:block;">Código de verificação</label>
                <CodeInputGroup
                  ref="codeInput"
                  v-model="codigo"
                  :erro="erros.codigo"
                />
              </div>

              <!-- Nova senha -->
              <div class="form-group">
                <label class="form-label">Nova senha</label>
                <div class="input-wrapper">
                  <span class="input-icon left">🔑</span>
                  <input
                    v-model="novaSenha"
                    :type="mostrarSenha ? 'text' : 'password'"
                    class="form-input has-icon-left has-icon-right"
                    :class="{ error: erros.novaSenha }"
                    placeholder="Mín. 8 caracteres"
                    autocomplete="new-password"
                  />
                  <span class="input-icon right" @click="mostrarSenha = !mostrarSenha">
                    {{ mostrarSenha ? '🙈' : '👁️' }}
                  </span>
                </div>
                <PasswordStrengthMeter :senha="novaSenha" />
                <p v-if="erros.novaSenha" class="input-error">⚠️ {{ erros.novaSenha }}</p>
              </div>

              <!-- Confirmar -->
              <div class="form-group">
                <label class="form-label">Confirmar nova senha</label>
                <div class="input-wrapper">
                  <span class="input-icon left">🔒</span>
                  <input
                    v-model="confirmarSenha"
                    :type="mostrarSenha ? 'text' : 'password'"
                    class="form-input has-icon-left"
                    :class="{ error: erros.confirmarSenha }"
                    placeholder="Repita a nova senha"
                    autocomplete="new-password"
                  />
                </div>
                <p v-if="erros.confirmarSenha" class="input-error">⚠️ {{ erros.confirmarSenha }}</p>
              </div>

              <button type="submit" class="btn btn-primary" :disabled="carregando">
                <span v-if="carregando" class="btn-spinner"></span>
                <span>{{ carregando ? 'Salvando…' : 'Redefinir senha' }}</span>
              </button>
            </form>
          </template>

          <div style="text-align:center; margin-top:1.25rem;">
            <router-link to="/login" style="font-size:0.875rem; color:var(--text-3);">
              ← Voltar ao login
            </router-link>
          </div>
        </div>
      </div>
    </div>
  `,
  data() {
    return {
      store,
      codigo: '',
      novaSenha: '',
      confirmarSenha: '',
      mostrarSenha: false,
      carregando: false,
      sucesso: false,
      erros: {},
    };
  },
  mounted() {
    if (!store.emailReset) this.$router.push('/esqueci-senha');
  },
  methods: {
    async redefinir() {
      this.erros = {};

      if (this.codigo.length < 6) {
        this.erros.codigo = 'Insira o código de 6 dígitos.'; return;
      }
      if (this.codigo !== store.codigoReset) {
        this.erros.codigo = 'Código incorreto.';
        this.$refs.codeInput?.reset();
        return;
      }
      if (!this.novaSenha || this.novaSenha.length < 8) {
        this.erros.novaSenha = 'A senha deve ter pelo menos 8 caracteres.'; return;
      }
      if (forcaSenha(this.novaSenha).nivel < 2) {
        this.erros.novaSenha = 'Escolha uma senha mais forte.'; return;
      }
      if (this.novaSenha !== this.confirmarSenha) {
        this.erros.confirmarSenha = 'As senhas não coincidem.'; return;
      }

      this.carregando = true;
      await new Promise(r => setTimeout(r, 700));

      const usuario = store.usuarios.find(
        u => u.email.toLowerCase() === store.emailReset?.toLowerCase()
      );
      if (usuario) {
        usuario.senha = this.novaSenha;
        salvarStorage();
      }

      store.emailReset = null;
      store.codigoReset = null;
      this.carregando = false;
      this.sucesso = true;
    },
  },
};

/* ----------------------------------------------------------
   DashboardView — Painel do usuário autenticado
   Abas: Visão Geral | Segurança | Perfil
   ---------------------------------------------------------- */
const DashboardView = {
  name: 'DashboardView',
  components: { CodeInputGroup, PasswordStrengthMeter, QRCodeDisplay },
  template: `
    <div class="dashboard-page">
      <div class="dashboard-inner">

        <!-- Cabeçalho -->
        <div class="dashboard-header">
          <div class="user-avatar">{{ usuario.avatar }}</div>
          <div class="user-info">
            <div class="user-name">{{ usuario.nome }}</div>
            <div class="user-email">{{ usuario.email }}</div>
          </div>
          <div class="dashboard-header-actions">
            <span :class="['badge', provedorBadge]">
              {{ provedorLabel }}
            </span>
            <button class="btn btn-secondary btn-sm" @click="sair">
              Sair 👋
            </button>
          </div>
        </div>

        <!-- Abas de navegação -->
        <div class="tabs-nav">
          <button
            v-for="aba in abas" :key="aba.id"
            :class="['tab-btn', { active: abaAtiva === aba.id }]"
            @click="abaAtiva = aba.id"
          >
            {{ aba.icone }} {{ aba.label }}
          </button>
        </div>

        <!-- ABA: Visão Geral -->
        <div class="tab-content" v-if="abaAtiva === 'geral'">
          <div class="stats-grid">
            <div class="stat-card">
              <div class="stat-label">Dias de conta</div>
              <div class="stat-value">{{ diasConta }}</div>
              <div class="stat-sub">desde o cadastro</div>
            </div>
            <div class="stat-card">
              <div class="stat-label">Sessões registradas</div>
              <div class="stat-value">{{ usuario.sessoes.length }}</div>
              <div class="stat-sub">total histórico</div>
            </div>
            <div class="stat-card">
              <div class="stat-label">Dois fatores</div>
              <div class="stat-value" style="font-size:1.2rem;">
                {{ usuario.doisFatores ? '✅ Ativo' : '❌ Inativo' }}
              </div>
              <div class="stat-sub">{{ usuario.doisFatores ? 'conta protegida' : 'recomendado ativar' }}</div>
            </div>
            <div class="stat-card">
              <div class="stat-label">Provedor</div>
              <div class="stat-value" style="font-size:1.1rem; text-transform:capitalize;">
                {{ usuario.provedor }}
              </div>
              <div class="stat-sub">método de autenticação</div>
            </div>
          </div>

          <!-- Último acesso -->
          <div class="section-card">
            <div class="section-title">Último acesso</div>
            <div style="display:flex; align-items:center; gap:0.75rem;">
              <span style="font-size:1.5rem;">🕐</span>
              <div>
                <div style="font-size:0.9rem; color:var(--text);">{{ formatarData(usuario.ultimoAcesso) }}</div>
                <div style="font-size:0.78rem; color:var(--text-3); margin-top:0.15rem;">
                  {{ sessaoAtual?.dispositivo ?? '—' }} · {{ sessaoAtual?.ip ?? '—' }}
                </div>
              </div>
              <span class="badge badge-success" style="margin-left:auto;">
                <span class="status-dot online"></span> Online agora
              </span>
            </div>
          </div>

          <!-- Aviso de 2FA se desativado -->
          <div v-if="!usuario.doisFatores" class="section-card"
            style="border-color: var(--warning); background: var(--warning-light);">
            <div style="display:flex; align-items:flex-start; gap:0.75rem;">
              <span style="font-size:1.4rem;">⚠️</span>
              <div style="flex:1;">
                <div style="font-size:0.9rem; font-weight:600; color:var(--warning); margin-bottom:0.25rem;">
                  Ative a autenticação de dois fatores
                </div>
                <div style="font-size:0.82rem; color:var(--text-2);">
                  Adicione uma camada extra de segurança à sua conta.
                </div>
              </div>
              <button class="btn btn-sm" @click="abaAtiva = 'seguranca'"
                style="background:var(--warning); color:#000; border:none; font-weight:600; flex-shrink:0;">
                Ativar 2FA
              </button>
            </div>
          </div>
        </div>

        <!-- ABA: Segurança -->
        <div class="tab-content" v-else-if="abaAtiva === 'seguranca'">

          <!-- Dois fatores -->
          <div class="section-card">
            <div class="section-title">
              🔒 Autenticação de dois fatores
              <span :class="['badge', usuario.doisFatores ? 'badge-success' : 'badge-neutral']">
                {{ usuario.doisFatores ? 'Ativo' : 'Inativo' }}
              </span>
            </div>

            <div class="toggle-row">
              <div class="toggle-info">
                <div class="toggle-label">Ativar 2FA</div>
                <div class="toggle-desc">
                  Exige um código do app autenticador ao fazer login.
                </div>
              </div>
              <label class="toggle-switch">
                <input type="checkbox" :checked="usuario.doisFatores" @change="toggle2FA" />
                <span class="toggle-track"></span>
              </label>
            </div>

            <!-- Botão para ver QR / gerenciar -->
            <div v-if="usuario.doisFatores" style="margin-top:0.75rem;">
              <button class="btn btn-secondary btn-sm" @click="abrirModal2FA">
                ⚙️ Gerenciar 2FA
              </button>
            </div>
          </div>

          <!-- Códigos de recuperação -->
          <div class="section-card" v-if="usuario.doisFatores">
            <div class="section-title">
              🗒️ Códigos de recuperação
              <span class="badge badge-info">
                {{ codigosDisponiveis }} disponíveis
              </span>
            </div>
            <p style="font-size:0.85rem; color:var(--text-2); margin-bottom:0.75rem;">
              Use estes códigos caso perca acesso ao app autenticador. Cada código só pode ser usado uma vez.
            </p>
            <div class="backup-codes-grid">
              <div
                v-for="c in usuario.codigosRecuperacao"
                :key="c.codigo"
                :class="['backup-code', { used: c.usado }]"
              >{{ c.codigo }}</div>
            </div>
            <button class="btn btn-secondary btn-sm" @click="regenerarCodigos" style="margin-top:0.5rem;">
              🔄 Gerar novos códigos
            </button>
          </div>

          <!-- Sessões ativas -->
          <div class="section-card">
            <div class="section-title">
              🖥️ Sessões ativas
              <button v-if="usuario.sessoes.length > 1" class="btn btn-danger btn-sm"
                @click="encerrarTodasSessoes">
                Encerrar todas
              </button>
            </div>
            <div v-if="usuario.sessoes.length === 0" style="color:var(--text-3); font-size:0.875rem;">
              Nenhuma sessão registrada.
            </div>
            <div class="session-list">
              <div
                v-for="sessao in usuario.sessoes"
                :key="sessao.id"
                class="session-item"
              >
                <div class="session-icon">{{ sessao.icone }}</div>
                <div class="session-info">
                  <div class="session-device">
                    {{ sessao.dispositivo }}
                    <span v-if="sessao.atual" class="badge badge-success" style="margin-left:0.35rem;">atual</span>
                  </div>
                  <div class="session-meta">{{ sessao.ip }} · {{ formatarData(sessao.data) }}</div>
                </div>
                <button
                  v-if="!sessao.atual"
                  class="btn btn-ghost btn-sm"
                  style="color:var(--danger);"
                  @click="encerrarSessao(sessao.id)"
                  title="Encerrar esta sessão"
                >✕</button>
              </div>
            </div>
          </div>
        </div>

        <!-- ABA: Perfil -->
        <div class="tab-content" v-else-if="abaAtiva === 'perfil'">

          <!-- Editar perfil -->
          <div class="section-card">
            <div class="section-title">👤 Informações pessoais</div>

            <!-- Seletor de avatar emoji -->
            <div class="form-group">
              <label class="form-label">Avatar</label>
              <div style="display:flex; flex-wrap:wrap; gap:0.5rem; margin-bottom:0.5rem;">
                <button
                  v-for="emoji in avatares"
                  :key="emoji"
                  @click="perfil.avatar = emoji"
                  :style="{
                    fontSize: '1.5rem',
                    padding: '0.3rem',
                    borderRadius: '8px',
                    border: perfil.avatar === emoji
                      ? '2px solid var(--primary)'
                      : '2px solid transparent',
                    background: perfil.avatar === emoji
                      ? 'var(--primary-light)'
                      : 'transparent',
                    cursor: 'pointer',
                    lineHeight: 1,
                  }"
                >{{ emoji }}</button>
              </div>
            </div>

            <!-- Nome -->
            <div class="form-group">
              <label class="form-label">Nome</label>
              <div class="input-wrapper">
                <span class="input-icon left">👤</span>
                <input
                  v-model.trim="perfil.nome"
                  type="text"
                  class="form-input has-icon-left"
                  :class="{ error: errosPerfil.nome }"
                  placeholder="Seu nome"
                />
              </div>
              <p v-if="errosPerfil.nome" class="input-error">⚠️ {{ errosPerfil.nome }}</p>
            </div>

            <!-- E-mail (somente leitura para OAuth) -->
            <div class="form-group">
              <label class="form-label">E-mail</label>
              <div class="input-wrapper">
                <span class="input-icon left">✉️</span>
                <input
                  :value="usuario.email"
                  type="email"
                  class="form-input has-icon-left"
                  :disabled="usuario.provedor !== 'email'"
                  style="opacity: 0.8;"
                />
              </div>
              <p v-if="usuario.provedor !== 'email'" class="input-hint">
                E-mail gerenciado pelo provedor {{ usuario.provedor }}.
              </p>
              <span v-if="usuario.verificado" class="badge badge-success" style="margin-top:0.35rem;">
                ✓ Verificado
              </span>
            </div>

            <button class="btn btn-primary" style="width:auto;" @click="salvarPerfil" :disabled="carregandoPerfil">
              <span v-if="carregandoPerfil" class="btn-spinner"></span>
              <span>{{ carregandoPerfil ? 'Salvando…' : 'Salvar alterações' }}</span>
            </button>
          </div>

          <!-- Alterar senha (apenas para contas email) -->
          <div class="section-card" v-if="usuario.provedor === 'email'">
            <div class="section-title">🔑 Alterar senha</div>

            <div class="form-group">
              <label class="form-label">Senha atual</label>
              <div class="input-wrapper">
                <span class="input-icon left">🔑</span>
                <input
                  v-model="senhas.atual"
                  :type="mostrarSenhas ? 'text' : 'password'"
                  class="form-input has-icon-left has-icon-right"
                  :class="{ error: errosSenha.atual }"
                  placeholder="Senha atual"
                />
                <span class="input-icon right" @click="mostrarSenhas = !mostrarSenhas">
                  {{ mostrarSenhas ? '🙈' : '👁️' }}
                </span>
              </div>
              <p v-if="errosSenha.atual" class="input-error">⚠️ {{ errosSenha.atual }}</p>
            </div>

            <div class="form-group">
              <label class="form-label">Nova senha</label>
              <div class="input-wrapper">
                <span class="input-icon left">🔒</span>
                <input
                  v-model="senhas.nova"
                  :type="mostrarSenhas ? 'text' : 'password'"
                  class="form-input has-icon-left"
                  :class="{ error: errosSenha.nova }"
                  placeholder="Nova senha"
                />
              </div>
              <PasswordStrengthMeter :senha="senhas.nova" />
              <p v-if="errosSenha.nova" class="input-error">⚠️ {{ errosSenha.nova }}</p>
            </div>

            <div class="form-group">
              <label class="form-label">Confirmar nova senha</label>
              <div class="input-wrapper">
                <span class="input-icon left">🔒</span>
                <input
                  v-model="senhas.confirmar"
                  :type="mostrarSenhas ? 'text' : 'password'"
                  class="form-input has-icon-left"
                  :class="{ error: errosSenha.confirmar }"
                  placeholder="Repita a nova senha"
                />
              </div>
              <p v-if="errosSenha.confirmar" class="input-error">⚠️ {{ errosSenha.confirmar }}</p>
            </div>

            <button class="btn btn-primary" style="width:auto;" @click="alterarSenha" :disabled="carregandoSenha">
              <span v-if="carregandoSenha" class="btn-spinner"></span>
              <span>{{ carregandoSenha ? 'Alterando…' : 'Alterar senha' }}</span>
            </button>
          </div>
        </div>

      </div>

      <!-- ======= MODAL: Configurar / Gerenciar 2FA ======= -->
      <div class="modal-overlay" v-if="modal2FA" @click.self="fecharModal2FA">
        <div class="modal-box">
          <div class="modal-header">
            <div class="modal-title">
              {{ usuario.doisFatores && !configurando2FA
                  ? '⚙️ Gerenciar 2FA'
                  : '🔒 Ativar autenticação de dois fatores' }}
            </div>
            <button class="modal-close" @click="fecharModal2FA">✕</button>
          </div>

          <!-- Etapa 1: QR Code + código atual -->
          <template v-if="configurando2FA && etapa2FA === 1">
            <p style="font-size:0.85rem; color:var(--text-2); margin-bottom:1rem;">
              Escaneie o QR Code com seu app autenticador (Google Authenticator, Authy, etc.)
              ou insira a chave manualmente.
            </p>

            <QRCodeDisplay :uri="uriOTPAuth" :segredo="segredoFormatado" />

            <div class="preview-panel">
              <div class="preview-panel-label">📱 Simulação — App Autenticador</div>
              <div class="preview-code" style="letter-spacing:0.25em;">{{ codigoTOTP }}</div>
              <div class="preview-timer">
                <span>{{ countdown }}s</span>
                <div class="timer-bar-track">
                  <div class="timer-bar-fill" :style="{ width: (countdown / 30 * 100) + '%' }"></div>
                </div>
              </div>
            </div>

            <p style="font-size:0.85rem; color:var(--text-2); margin: 0.75rem 0 0.35rem;">
              Insira o código mostrado no app para confirmar:
            </p>
            <CodeInputGroup
              ref="codeInput2FA"
              v-model="codigoAtivacao"
              :erro="erro2FA"
            />

            <div style="display:flex; gap:0.5rem; margin-top:0.5rem;">
              <button class="btn btn-secondary" style="flex:1;" @click="fecharModal2FA">Cancelar</button>
              <button class="btn btn-primary"   style="flex:2;" @click="confirmarAtivacao2FA"
                :disabled="carregando2FA || codigoAtivacao.length < 6">
                <span v-if="carregando2FA" class="btn-spinner"></span>
                <span>{{ carregando2FA ? 'Ativando…' : 'Ativar 2FA' }}</span>
              </button>
            </div>
          </template>

          <!-- Etapa 2: Códigos de recuperação -->
          <template v-else-if="configurando2FA && etapa2FA === 2">
            <p style="font-size:0.875rem; color:var(--text-2); margin-bottom:0.75rem;">
              Salve estes códigos em local seguro. Cada um pode ser usado uma vez
              caso você perca acesso ao app autenticador.
            </p>
            <div class="backup-codes-grid">
              <div
                v-for="c in novosCodigos" :key="c.codigo"
                class="backup-code"
              >{{ c.codigo }}</div>
            </div>
            <button class="btn btn-primary" style="margin-top:1rem;" @click="finalizarAtivacao2FA">
              Entendi, salvei meus códigos ✓
            </button>
          </template>

          <!-- Gerenciamento (2FA já ativo) -->
          <template v-else-if="!configurando2FA">
            <p style="font-size:0.85rem; color:var(--text-2); margin-bottom:1rem;">
              O 2FA está ativo nesta conta. Você pode visualizar o QR e os códigos ou desativar.
            </p>

            <QRCodeDisplay :uri="uriOTPAuth" :segredo="segredoFormatado" />

            <div class="preview-panel">
              <div class="preview-panel-label">📱 App Autenticador — código atual</div>
              <div class="preview-code" style="letter-spacing:0.25em;">{{ codigoTOTP }}</div>
              <div class="preview-timer">
                <span>{{ countdown }}s</span>
                <div class="timer-bar-track">
                  <div class="timer-bar-fill" :style="{ width: (countdown / 30 * 100) + '%' }"></div>
                </div>
              </div>
            </div>

            <div class="divider"></div>

            <button class="btn btn-danger" @click="desativar2FA">
              Desativar autenticação de dois fatores
            </button>
          </template>
        </div>
      </div>
    </div>
  `,

  data() {
    return {
      store,
      abaAtiva: 'geral',
      abas: [
        { id: 'geral',    label: 'Visão Geral', icone: '📊' },
        { id: 'seguranca',label: 'Segurança',   icone: '🔒' },
        { id: 'perfil',   label: 'Perfil',      icone: '👤' },
      ],
      avatares: ['🙂', '😎', '🤓', '👩', '👨', '🧑', '👩‍💻', '👨‍💻', '🐱', '🦊', '🐼', '🤖'],

      // Perfil editável
      perfil: { nome: '', avatar: '' },
      errosPerfil: {},
      carregandoPerfil: false,

      // Alterar senha
      senhas: { atual: '', nova: '', confirmar: '' },
      errosSenha: {},
      carregandoSenha: false,
      mostrarSenhas: false,

      // 2FA
      modal2FA: false,
      configurando2FA: false,
      etapa2FA: 1,
      segredo2FATemp: '',
      codigoTOTP: '',
      codigoAtivacao: '',
      erro2FA: '',
      carregando2FA: false,
      novosCodigos: [],
      countdown: 30,
      intervalo: null,
    };
  },

  computed: {
    usuario() { return store.usuarioAtual; },
    sessaoAtual() {
      return this.usuario?.sessoes?.find(s => s.atual) ?? null;
    },
    diasConta() {
      return diasDesde(this.usuario?.criadoEm ?? new Date().toISOString());
    },
    codigosDisponiveis() {
      return this.usuario?.codigosRecuperacao?.filter(c => !c.usado).length ?? 0;
    },
    provedorLabel() {
      const map = { email: '✉️ Email', google: '🌐 Google', github: '🐙 GitHub' };
      return map[this.usuario?.provedor] ?? this.usuario?.provedor;
    },
    provedorBadge() {
      const map = { email: 'badge-info', google: 'badge-warning', github: 'badge-neutral' };
      return map[this.usuario?.provedor] ?? 'badge-neutral';
    },
    segredoFormatado() {
      const s = this.usuario?.doisFatores
        ? this.usuario.segredo2FA
        : this.segredo2FATemp;
      if (!s) return '';
      return s.match(/.{1,4}/g)?.join(' ') ?? s;
    },
    // URI otpauth:// real — escaneável por Google Authenticator, Authy etc.
    uriOTPAuth() {
      const segredo = this.usuario?.doisFatores
        ? this.usuario.segredo2FA
        : this.segredo2FATemp;
      if (!segredo) return '';
      const label = encodeURIComponent(`AuthFlow:${this.usuario.email}`);
      return `otpauth://totp/${label}?secret=${segredo}&issuer=AuthFlow&algorithm=SHA1&digits=6&period=30`;
    },
  },

  mounted() {
    if (!store.usuarioAtual) { this.$router.push('/login'); return; }
    this.perfil.nome   = this.usuario.nome;
    this.perfil.avatar = this.usuario.avatar;
    this.iniciarTimerTOTP();
  },

  beforeUnmount() {
    clearInterval(this.intervalo);
  },

  methods: {
    formatarData,

    // ---------- Temporizador TOTP ----------
    iniciarTimerTOTP() {
      this.atualizarTOTP();
      this.intervalo = setInterval(() => this.atualizarTOTP(), 1000);
    },

    atualizarTOTP() {
      this.countdown = 30 - (Math.floor(Date.now() / 1000) % 30);
      const segredo = this.usuario.doisFatores
        ? this.usuario.segredo2FA
        : this.segredo2FATemp;
      if (segredo) {
        this.codigoTOTP = calcularTOTP(segredo);
      }
    },

    // ---------- Logout ----------
    sair() {
      const usuario = store.usuarioAtual;
      if (usuario) {
        usuario.sessoes.forEach(s => { s.atual = false; });
      }
      store.usuarioAtual = null;
      salvarStorage();
      mostrarToast('Sessão encerrada com sucesso.', 'info');
      this.$router.push('/login');
    },

    // ---------- Sessões ----------
    encerrarSessao(sessaoId) {
      this.usuario.sessoes = this.usuario.sessoes.filter(s => s.id !== sessaoId);
      salvarStorage();
      mostrarToast('Sessão encerrada.', 'info');
    },

    encerrarTodasSessoes() {
      // Mantém apenas a sessão atual
      const atual = this.usuario.sessoes.find(s => s.atual);
      this.usuario.sessoes = atual ? [atual] : [];
      salvarStorage();
      mostrarToast('Todas as outras sessões foram encerradas.', 'success');
    },

    // ---------- Perfil ----------
    async salvarPerfil() {
      this.errosPerfil = {};
      if (!this.perfil.nome || this.perfil.nome.length < 2) {
        this.errosPerfil.nome = 'Informe um nome válido.'; return;
      }
      this.carregandoPerfil = true;
      await new Promise(r => setTimeout(r, 600));
      this.usuario.nome   = this.perfil.nome;
      this.usuario.avatar = this.perfil.avatar;
      salvarStorage();
      this.carregandoPerfil = false;
      mostrarToast('Perfil atualizado! ✅', 'success');
    },

    // ---------- Alterar senha ----------
    async alterarSenha() {
      this.errosSenha = {};
      if (!this.senhas.atual) {
        this.errosSenha.atual = 'Informe a senha atual.'; return;
      }
      if (this.senhas.atual !== this.usuario.senha) {
        this.errosSenha.atual = 'Senha atual incorreta.'; return;
      }
      if (!this.senhas.nova || this.senhas.nova.length < 8) {
        this.errosSenha.nova = 'A nova senha deve ter pelo menos 8 caracteres.'; return;
      }
      if (forcaSenha(this.senhas.nova).nivel < 2) {
        this.errosSenha.nova = 'Escolha uma senha mais forte.'; return;
      }
      if (this.senhas.nova !== this.senhas.confirmar) {
        this.errosSenha.confirmar = 'As senhas não coincidem.'; return;
      }

      this.carregandoSenha = true;
      await new Promise(r => setTimeout(r, 700));
      this.usuario.senha = this.senhas.nova;
      this.senhas = { atual: '', nova: '', confirmar: '' };
      salvarStorage();
      this.carregandoSenha = false;
      mostrarToast('Senha alterada com sucesso! 🔒', 'success');
    },

    // ---------- 2FA toggle ----------
    toggle2FA(e) {
      if (e.target.checked) {
        this.abrirConfigurar2FA();
      } else {
        this.abrirModal2FA();
      }
    },

    abrirConfigurar2FA() {
      this.segredo2FATemp  = gerarSegredo2FA();
      this.codigoTOTP      = calcularTOTP(this.segredo2FATemp);
      this.codigoAtivacao  = '';
      this.erro2FA         = '';
      this.etapa2FA        = 1;
      this.configurando2FA = true;
      this.modal2FA        = true;
    },

    abrirModal2FA() {
      this.configurando2FA = false;
      if (this.usuario.doisFatores) {
        this.codigoTOTP = calcularTOTP(this.usuario.segredo2FA);
      }
      this.modal2FA = true;
    },

    fecharModal2FA() {
      this.modal2FA = false;
      this.segredo2FATemp = '';
    },

    async confirmarAtivacao2FA() {
      this.erro2FA = '';
      if (this.codigoAtivacao.length < 6) return;

      this.carregando2FA = true;
      await new Promise(r => setTimeout(r, 500));

      const esperado = calcularTOTP(this.segredo2FATemp);
      if (this.codigoAtivacao !== esperado) {
        this.erro2FA = 'Código inválido. Verifique o app autenticador.';
        this.$refs.codeInput2FA?.reset();
        this.carregando2FA = false;
        return;
      }

      this.novosCodigos = gerarCodigosRecuperacao();
      this.etapa2FA = 2;
      this.carregando2FA = false;
    },

    finalizarAtivacao2FA() {
      this.usuario.doisFatores        = true;
      this.usuario.segredo2FA         = this.segredo2FATemp;
      this.usuario.codigosRecuperacao = this.novosCodigos;
      this.segredo2FATemp = '';
      salvarStorage();
      this.modal2FA = false;
      mostrarToast('2FA ativado com sucesso! 🔐', 'success');
    },

    desativar2FA() {
      this.usuario.doisFatores        = false;
      this.usuario.segredo2FA         = null;
      this.usuario.codigosRecuperacao = [];
      salvarStorage();
      this.modal2FA = false;
      mostrarToast('2FA desativado.', 'warning');
    },

    regenerarCodigos() {
      this.usuario.codigosRecuperacao = gerarCodigosRecuperacao();
      salvarStorage();
      mostrarToast('Novos códigos de recuperação gerados.', 'success');
    },
  },
};

/* ============================================================
   SEÇÃO 6: ROTEADOR (Vue Router 4)
   ============================================================ */

const roteador = VueRouter.createRouter({
  history: VueRouter.createWebHashHistory(),
  routes: [
    { path: '/',                component: LoginView,            name: 'home',    redirect: '/login' },
    { path: '/login',           component: LoginView,            name: 'login'           },
    { path: '/cadastro',        component: RegisterView,         name: 'cadastro'        },
    { path: '/verificar-email', component: EmailVerificationView,name: 'verificar-email' },
    { path: '/2fa',             component: TwoFactorLoginView,   name: '2fa'             },
    { path: '/esqueci-senha',   component: ForgotPasswordView,   name: 'esqueci-senha'   },
    { path: '/redefinir-senha', component: ResetPasswordView,    name: 'redefinir-senha' },
    { path: '/dashboard',       component: DashboardView,        name: 'dashboard'       },
    // Fallback
    { path: '/:pathMatch(.*)*', redirect: '/login' },
  ],
  scrollBehavior() { return { top: 0, behavior: 'smooth' }; },
});

// Guarda de navegação: redireciona usuários não autenticados
roteador.beforeEach((to) => {
  const rotasProtegidas = ['dashboard'];
  const rotasPublicas   = ['login', 'cadastro', 'verificar-email', '2fa', 'esqueci-senha', 'redefinir-senha'];

  if (rotasProtegidas.includes(to.name) && !store.usuarioAtual) {
    return { name: 'login' };
  }
  if (rotasPublicas.includes(to.name) && store.usuarioAtual) {
    return { name: 'dashboard' };
  }
});

/* ============================================================
   SEÇÃO 7: APP PRINCIPAL
   ============================================================ */

const App = {
  name: 'App',
  components: { AppNavbar, AppToast },
  template: `
    <div :class="['app-root', store.tema]">
      <AppNavbar />
      <AppToast />
      <router-view />
    </div>
  `,
  data() { return { store }; },
  watch: {
    'store.tema': {
      immediate: true,
      handler(tema) { document.body.className = tema; },
    },
  },
};

// Inicialização
carregarStorage();
document.body.className = store.tema;

const app = Vue.createApp(App);
app.use(roteador);
app.mount('#app');
