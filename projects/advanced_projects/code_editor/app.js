'use strict';

/* ============================================================
   CODEFLOW — EDITOR DE CÓDIGO ONLINE
   Vue.js 3 (CDN) + Ace Editor (CDN) + Piston API

   Funcionalidades:
     • Syntax highlighting para 7 linguagens (Ace Editor)
     • Execução de JS/HTML/CSS no navegador (sem API)
     • Execução de Python, C++, Java, TypeScript via Piston API
     • Captura de console.log com cores no terminal
     • Prévia ao vivo de HTML e CSS em iframe
     • Compartilhamento de código via URL (base64)
     • Download do código como arquivo
     • Layout split-pane redimensionável
     • Tema claro / escuro
     • Atalho Ctrl+Enter para executar
   ============================================================ */

/* ============================================================
   SEÇÃO 1: CONSTANTES E TEMPLATES DE CÓDIGO
   Configuração de todas as linguagens suportadas
   ============================================================ */

/** Configuração de cada linguagem suportada */
const LINGUAGENS = [
  {
    id: 'javascript',
    label: 'JavaScript',
    icone: '🟨',
    aceMode: 'javascript',
    extensao: 'js',
    pistonLang: null,            // null = executa no browser
    pistonNome: null,
  },
  {
    id: 'html',
    label: 'HTML',
    icone: '🌐',
    aceMode: 'html',
    extensao: 'html',
    pistonLang: null,            // null = renderiza em iframe
    pistonNome: null,
  },
  {
    id: 'css',
    label: 'CSS',
    icone: '🎨',
    aceMode: 'css',
    extensao: 'css',
    pistonLang: null,            // null = renderiza em iframe com wrapper
    pistonNome: null,
  },
  {
    id: 'python',
    label: 'Python',
    icone: '🐍',
    aceMode: 'python',
    extensao: 'py',
    pistonLang: null,   // executa no browser via Pyodide
    pistonNome: null,
  },
  {
    id: 'typescript',
    label: 'TypeScript',
    icone: '🔷',
    aceMode: 'typescript',
    extensao: 'ts',
    pistonLang: 'typescript',
    pistonNome: 'main.ts',
  },
];

/** Código de exemplo para cada linguagem */
const TEMPLATES = {
  javascript: `// Olá, mundo! 👋
console.log("Olá, mundo!");

// Arrays e iteração
const frutas = ["🍎 Maçã", "🍊 Laranja", "🍋 Limão"];
frutas.forEach((fruta, i) => {
  console.log(\`\${i + 1}. \${fruta}\`);
});

// Função com retorno
function calcularFatorial(n) {
  if (n <= 1) return 1;
  return n * calcularFatorial(n - 1);
}

console.log("Fatorial de 5:", calcularFatorial(5));
console.log("Fatorial de 10:", calcularFatorial(10));

// Objeto
const pessoa = { nome: "Maria", idade: 28, linguagem: "JavaScript" };
console.log(\`\${pessoa.nome} tem \${pessoa.idade} anos e programa em \${pessoa.linguagem}.\`);`,

  html: `<!DOCTYPE html>
<html lang="pt-BR">
<head>
  <meta charset="UTF-8" />
  <title>Minha Página</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body {
      font-family: sans-serif;
      display: flex;
      align-items: center;
      justify-content: center;
      min-height: 100vh;
      background: linear-gradient(135deg, #0d9488 0%, #6366f1 100%);
    }
    .card {
      background: #fff;
      padding: 2.5rem 3rem;
      border-radius: 20px;
      text-align: center;
      box-shadow: 0 24px 60px rgba(0,0,0,0.25);
      max-width: 400px;
      width: 90%;
    }
    h1 { color: #0d9488; font-size: 1.8rem; margin-bottom: 0.5rem; }
    p  { color: #64748b; margin-bottom: 1.5rem; line-height: 1.6; }
    .btn {
      background: #0d9488;
      color: white;
      border: none;
      padding: 0.65rem 1.75rem;
      border-radius: 10px;
      font-size: 1rem;
      cursor: pointer;
      transition: all 0.2s;
    }
    .btn:hover { background: #0f766e; transform: translateY(-1px); }
    .counter { font-size: 2.5rem; font-weight: 800; color: #0d9488; margin: 1rem 0; }
  </style>
</head>
<body>
  <div class="card">
    <h1>Olá, mundo! 👋</h1>
    <p>Edite este HTML e clique em <strong>Executar</strong> para ver a prévia.</p>
    <div class="counter" id="num">0</div>
    <button class="btn" onclick="document.getElementById('num').textContent++">
      Clique para contar +1
    </button>
  </div>
</body>
</html>`,

  css: `/* Estilos de demonstração — veja a prévia ao executar */

body {
  font-family: 'Segoe UI', sans-serif;
  background: linear-gradient(135deg, #0f172a, #1e3a5f);
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
}

h1 {
  color: #0d9488;
  font-size: 2rem;
  margin-bottom: 0.5rem;
}

p {
  color: #94a3b8;
  line-height: 1.7;
  margin-bottom: 1rem;
}

.btn {
  background: #0d9488;
  color: white;
  border: none;
  padding: 0.6rem 1.4rem;
  border-radius: 8px;
  cursor: pointer;
  font-size: 0.95rem;
  transition: transform 0.2s, box-shadow 0.2s;
}

.btn:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 20px rgba(13, 148, 136, 0.4);
}

.btn:active {
  transform: translateY(0px) scale(0.97);
  box-shadow: 0 2px 6px rgba(13, 148, 136, 0.3);
}

.box {
  background: rgba(255, 255, 255, 0.07);
  border: 1px solid rgba(255, 255, 255, 0.12);
  border-radius: 12px;
  padding: 1rem 1.25rem;
  color: #e2e8f0;
  margin: 0.5rem 0;
  backdrop-filter: blur(8px);
}

ul { color: #94a3b8; padding-left: 1.2rem; }
li { margin: 0.3rem 0; }
a  { color: #0d9488; }`,

  python: `# Olá, mundo! 🐍
print("Olá, mundo!")

# Lista e iteração
frutas = ["🍎 Maçã", "🍊 Laranja", "🍋 Limão"]
for i, fruta in enumerate(frutas, 1):
    print(f"{i}. {fruta}")

# Função recursiva
def fatorial(n):
    if n <= 1:
        return 1
    return n * fatorial(n - 1)

print(f"\\nFatorial de 5 = {fatorial(5)}")
print(f"Fatorial de 10 = {fatorial(10)}")

# Compreensão de lista
pares = [x for x in range(1, 21) if x % 2 == 0]
print(f"\\nNúmeros pares de 1 a 20: {pares}")

# Dicionário
pessoa = {"nome": "Maria", "idade": 28, "linguagem": "Python"}
print(f"\\n{pessoa['nome']} tem {pessoa['idade']} anos e programa em {pessoa['linguagem']}.")`,

  typescript: `// Olá, mundo! 🔷
console.log("Olá, mundo! — TypeScript");

// Tipagem estática
interface Pessoa {
  nome: string;
  idade: number;
  linguagem: string;
}

const pessoa: Pessoa = {
  nome: "Maria",
  idade: 28,
  linguagem: "TypeScript",
};

console.log(\`\${pessoa.nome} tem \${pessoa.idade} anos e programa em \${pessoa.linguagem}.\`);

// Generics
function primeiro<T>(arr: T[]): T | undefined {
  return arr[0];
}

const frutas: string[] = ["🍎 Maçã", "🍊 Laranja", "🍋 Limão"];
console.log("\\nPrimeira fruta:", primeiro(frutas));

// Enum
enum Status { Ativo = "ATIVO", Inativo = "INATIVO" }
const statusAtual: Status = Status.Ativo;
console.log("Status atual:", statusAtual);

// Fatorial com tipos
const fatorial = (n: number): number => (n <= 1 ? 1 : n * fatorial(n - 1));
console.log("\\nFatorial de 5:", fatorial(5));`,
};

/** Wrapper HTML para prévia de CSS puro */
const CSS_PREVIEW_WRAPPER = (css) => `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="UTF-8">
<style>
* { box-sizing: border-box; margin: 0; padding: 0; }
.demo-container { max-width: 680px; margin: 0 auto; padding: 24px; }
.demo-input-row { display: flex; gap: 8px; align-items: center; margin-top: 8px; }
.demo-input-row input { flex: 1; }
.demo-send-btn { padding: 0.45rem 1rem; background: #0d9488; color: #fff; border: none; border-radius: 8px; cursor: pointer; font-size: 0.875rem; white-space: nowrap; }
.demo-send-btn:hover { background: #0f766e; }
.demo-msg { margin-top: 10px; font-size: 0.9rem; color: #22c55e; font-weight: 500; display: none; }
.demo-msg.visible { display: block; }
${css}
</style>
</head>
<body>
<div class="demo-container">
  <h1 style="margin-bottom:1.5rem;">Prévia CSS</h1>
  <h2 style="margin-bottom:1rem;">Subtítulo de exemplo</h2>
  <p style="margin-bottom:1.5rem;">Este é um parágrafo de texto para testar seus estilos CSS.</p>
  <button class="btn" style="margin-bottom:1.5rem;" onclick="this.classList.toggle('clicked'); this.textContent = this.classList.contains('clicked') ? 'Clicado! ✓' : 'Botão de exemplo'">Botão de exemplo</button>
  <div class="box" style="margin-bottom:1.5rem;">Exemplo de Div na tela</div>
  <button class="btn" style="margin-bottom:0.75rem;" onclick="
    var items = document.querySelectorAll('#demo-list li');
    var lista = [['🚀 JavaScript','🐍 Python','⚙️ C++'],['🌐 HTML','🎨 CSS','🔷 TypeScript'],['Item da lista 1','Item da lista 2','Item da lista 3']];
    var idx = (parseInt(this.dataset.idx||0) + 1) % lista.length;
    this.dataset.idx = idx;
    items.forEach(function(li, i){ li.textContent = lista[idx][i]; });
  ">Mudança de itens</button>
  <ul id="demo-list" style="margin-bottom:1.5rem;">
    <li>Item da lista 1</li>
    <li>Item da lista 2</li>
    <li>Item da lista 3</li>
  </ul>
  <a href="#" style="display:block; margin-bottom:1.5rem;">Link de exemplo</a>
  <div>
    <div class="demo-input-row">
      <input type="text" placeholder="Digite sua mensagem..." />
      <button class="demo-send-btn" onclick="
        var inp = this.parentElement.querySelector('input');
        var msg = document.getElementById('demo-feedback');
        if(inp.value.trim()){
          msg.classList.add('visible');
          inp.value = '';
        }
      ">Enviar</button>
    </div>
    <p id="demo-feedback" class="demo-msg">Mensagem recebida com Sucesso ✓</p>
  </div>
</div>
</body>
</html>`;

/* ============================================================
   SEÇÃO 2: STORE GLOBAL
   Estado reativo compartilhado por todos os componentes
   ============================================================ */

const store = Vue.reactive({
  // Preferência de tema
  tema: 'dark',

  // Linguagem selecionada
  linguagem: 'javascript',

  // Código do editor
  codigo: TEMPLATES['javascript'],

  // Terminal / saída
  saida: '',
  estadoSaida: 'idle',     // 'idle' | 'executando' | 'sucesso' | 'erro'
  tempoExecucao: null,     // ms

  // Painel de saída
  abaSaida: 'terminal',   // 'terminal' | 'preview'
  htmlPreview: '',         // srcdoc do iframe

  // Posição do cursor
  cursorLinha: 1,
  cursorColuna: 1,

  // Configurações do editor
  fontSize: 14,
  tabSize: 2,
  wordWrap: false,

  // Notificação toast
  toast: null,

  // Largura do painel do editor (split)
  editorWidth: '55%',
});

/* ============================================================
   SEÇÃO 3: UTILITÁRIOS
   ============================================================ */

/**
 * Retorna a configuração da linguagem atual
 * @param {string} id
 */
function getLinguagem(id) {
  return LINGUAGENS.find(l => l.id === id) ?? LINGUAGENS[0];
}

/**
 * Executa JavaScript no browser com captura de console.*
 * @param {string} codigo
 * @returns {{ sucesso: boolean, saida: string }}
 */
function executarJavaScript(codigo) {
  const logs = [];

  function formatarValor(v) {
    if (v === null)      return 'null';
    if (v === undefined) return 'undefined';
    if (typeof v === 'object') {
      try { return JSON.stringify(v, null, 2); } catch { return String(v); }
    }
    return String(v);
  }

  const consoleFake = {
    log:   (...a) => logs.push({ tipo: 'normal',  texto: a.map(formatarValor).join(' ') }),
    error: (...a) => logs.push({ tipo: 'error',   texto: '❌ ' + a.map(formatarValor).join(' ') }),
    warn:  (...a) => logs.push({ tipo: 'warn',    texto: '⚠️ '  + a.map(formatarValor).join(' ') }),
    info:  (...a) => logs.push({ tipo: 'info',    texto: 'ℹ️ '  + a.map(formatarValor).join(' ') }),
    table: (v)    => logs.push({ tipo: 'normal',  texto: JSON.stringify(v, null, 2) }),
    clear: ()     => logs.length = 0,
  };

  try {
    // Executa em escopo isolado com console substituído
    const fn = new Function('console', codigo);
    fn(consoleFake);
    return {
      sucesso: true,
      logs,
      saida: logs.map(l => l.texto).join('\n') || '(sem saída no console)',
    };
  } catch (e) {
    return {
      sucesso: false,
      logs: [{ tipo: 'error', texto: e.toString() }],
      saida: e.toString(),
    };
  }
}

/**
 * Carrega dinamicamente um script externo (evita duplicatas)
 */
function carregarScript(src) {
  return new Promise((resolve, reject) => {
    if (document.querySelector(`script[src="${src}"]`)) { resolve(); return; }
    const s = document.createElement('script');
    s.src = src;
    s.onload = resolve;
    s.onerror = () => reject(new Error(`Falha ao carregar: ${src}`));
    document.head.appendChild(s);
  });
}

/* ----------------------------------------------------------
   Python no browser via Pyodide (WebAssembly)
   ~10 MB no primeiro carregamento, fica em cache depois
   ---------------------------------------------------------- */
let _pyodide = null;
let _pyodidePromise = null;

async function obterPyodide() {
  if (_pyodide) return _pyodide;
  if (!_pyodidePromise) {
    _pyodidePromise = (async () => {
      await carregarScript('https://cdn.jsdelivr.net/pyodide/v0.26.2/full/pyodide.js');
      const py = await loadPyodide();  // eslint-disable-line no-undef
      _pyodide = py;
      return py;
    })();
  }
  return _pyodidePromise;
}

async function executarPythonBrowser(codigo) {
  const py = await obterPyodide();
  const linhas = [];
  py.setStdout({ batched: s => linhas.push(s) });
  py.setStderr({ batched: s => linhas.push('❌ ' + s) });
  try {
    await py.runPythonAsync(codigo);
    const sucesso = !linhas.some(l => l.startsWith('❌'));
    return { sucesso, saida: linhas.join('\n') || '(sem saída)' };
  } catch (e) {
    return { sucesso: false, saida: String(e) };
  }
}

/* ----------------------------------------------------------
   TypeScript no browser via TypeScript compiler (CDN)
   Transpila para JS e executa como JavaScript
   ---------------------------------------------------------- */
let _tsCarregado = false;

async function executarTypeScriptBrowser(codigo) {
  if (!_tsCarregado) {
    await carregarScript('https://unpkg.com/typescript@5.3.3/lib/typescript.js');
    _tsCarregado = true;
  }

  let jsCode;
  try {
    const res = window.ts.transpileModule(codigo, {
      compilerOptions: {
        target: 99,  // ES2020
        module: 0,   // None
        strict: false,
      },
      reportDiagnostics: true,
    });

    const erros = (res.diagnostics || []).map(d =>
      typeof d.messageText === 'string' ? d.messageText : d.messageText.messageText
    );
    if (erros.length) {
      return { sucesso: false, saida: '❌ Erro TypeScript:\n' + erros.join('\n') };
    }
    jsCode = res.outputText;
  } catch (e) {
    return { sucesso: false, saida: '❌ Erro na transpilação: ' + e.message };
  }

  // Executa o JS gerado com o mesmo executor do browser
  return executarJavaScript(jsCode);
}

/**
 * Prepara a prévia HTML/CSS em iframe (retorna o srcdoc)
 * @param {string} codigo
 * @param {string} linguagem  'html' | 'css'
 * @returns {string} srcdoc para o iframe
 */
function prepararPrevia(codigo, linguagem) {
  if (linguagem === 'html') return codigo;
  if (linguagem === 'css')  return CSS_PREVIEW_WRAPPER(codigo);
  return '';
}

/**
 * Executa código remotamente via Piston API (https://emkc.org)
 * Suporte: Python, C++, Java, TypeScript
 * @param {string} codigo
 * @param {object} lang - configuração da linguagem
 * @returns {Promise<{ sucesso: boolean, saida: string }>}
 */
async function executarViaPiston(codigo, lang) {
  // Lista de servidores Piston públicos — tentados em ordem
  const ENDPOINTS = [
    'https://emkc.org/api/v2/piston/execute',
    'https://piston.rodentboi.com/api/v2/piston/execute',
    'https://piston.lxvi.dev/api/v2/piston/execute',
  ];

  const body = {
    language: lang.pistonLang,
    version: '*',
    files: [{ name: lang.pistonNome, content: codigo }],
    run_timeout: 5000,
    compile_timeout: 10000,
  };

  let ultimoStatus = null;

  for (const url of ENDPOINTS) {
    let resp;
    try {
      resp = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
      });
    } catch {
      // Falha de rede — tenta o próximo servidor
      continue;
    }

    if (resp.ok) {
      const data = await resp.json();
      const run     = data.run     ?? {};
      const compile = data.compile ?? {};

      // Erro de compilação (C++, Java)
      if (compile.stderr) {
        return { sucesso: false, saida: compile.stderr.trim() };
      }

      const saida  = (run.output ?? run.stdout ?? '').trim();
      const stderr = (run.stderr ?? '').trim();
      const textoFinal = [saida, stderr].filter(Boolean).join('\n') || '(sem saída)';

      return { sucesso: run.code === 0, saida: textoFinal };
    }

    ultimoStatus = resp.status;

    // Erros que indicam que vale tentar outro servidor
    if ([401, 403, 404, 429, 503, 502, 504].includes(resp.status)) continue;

    // Outros erros HTTP: aborta imediatamente
    throw new Error(`Erro na API: HTTP ${resp.status}`);
  }

  // Todos os servidores falharam
  const dica = ultimoStatus === 401 || ultimoStatus === 403
    ? 'Os servidores públicos de execução estão temporariamente restritos.\nJavaScript, HTML e CSS funcionam sem internet (executam no browser).'
    : `Não foi possível conectar aos servidores de execução (HTTP ${ultimoStatus}).\nVerifique sua conexão com a internet.`;

  throw new Error(dica);
}

/**
 * Gera e copia para a área de transferência o link de compartilhamento.
 * O código é codificado em base64 no hash da URL.
 */
function compartilharCodigo() {
  try {
    const payload = JSON.stringify({
      lang: store.linguagem,
      code: store.codigo,
    });
    // TextEncoder converte a string UTF-8 para bytes antes do btoa
    const encoded = btoa(String.fromCharCode(...new TextEncoder().encode(payload)));
    const url = `${location.href.split('#')[0]}#share=${encoded}`;

    navigator.clipboard.writeText(url).then(() => {
      mostrarToast('Link copiado para a área de transferência! 🔗', 'success');
    }).catch(() => {
      // Fallback para navegadores sem clipboard API
      prompt('Copie o link abaixo:', url);
    });
  } catch {
    mostrarToast('Erro ao gerar link.', 'error');
  }
}

/**
 * Lê o hash da URL e restaura o código compartilhado (se houver)
 */
function carregarDaURL() {
  try {
    const hash = location.hash;
    if (!hash.startsWith('#share=')) return;
    const encoded = hash.slice(7);
    const payload = JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(encoded), c => c.charCodeAt(0))));
    if (payload.lang && payload.code !== undefined) {
      store.linguagem = payload.lang;
      store.codigo    = payload.code;
      mostrarToast('Código carregado do link compartilhado! ✅', 'info');
    }
  } catch {
    // Hash inválido — ignora silenciosamente
  }
}

/**
 * Faz o download do código atual como arquivo
 */
function baixarCodigo() {
  const lang = getLinguagem(store.linguagem);
  const nomeArquivo = `codigo.${lang.extensao}`;
  const blob = new Blob([store.codigo], { type: 'text/plain;charset=utf-8' });
  const url  = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href     = url;
  link.download = nomeArquivo;
  link.click();
  URL.revokeObjectURL(url);
  mostrarToast(`Download: ${nomeArquivo}`, 'success');
}

/**
 * Exibe uma notificação toast temporária
 * @param {string} mensagem
 * @param {'success'|'error'|'info'|'warning'} tipo
 */
function mostrarToast(mensagem, tipo = 'info') {
  store.toast = { mensagem, tipo };
  setTimeout(() => { store.toast = null; }, 3000);
}

/**
 * Salva preferências no localStorage (tema, fontSize, tabSize)
 */
function salvarPreferencias() {
  localStorage.setItem('codeflow_prefs', JSON.stringify({
    tema:     store.tema,
    fontSize: store.fontSize,
    tabSize:  store.tabSize,
    wordWrap: store.wordWrap,
  }));
}

/**
 * Carrega preferências do localStorage
 */
function carregarPreferencias() {
  try {
    const raw = localStorage.getItem('codeflow_prefs');
    if (!raw) return;
    const p = JSON.parse(raw);
    if (p.tema)     store.tema     = p.tema;
    if (p.fontSize) store.fontSize = p.fontSize;
    if (p.tabSize)  store.tabSize  = p.tabSize;
    if (p.wordWrap !== undefined) store.wordWrap = p.wordWrap;
  } catch { /* ignora */ }
}

/* ============================================================
   SEÇÃO 4: COMPONENTES REUTILIZÁVEIS
   ============================================================ */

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
      return { success: '✅', error: '❌', warning: '⚠️', info: 'ℹ️' }[store.toast?.tipo] ?? 'ℹ️';
    },
  },
};

/* ----------------------------------------------------------
   EditorPanel — Wrapper do Ace Editor com reactivity Vue
   ---------------------------------------------------------- */
const EditorPanel = {
  name: 'EditorPanel',
  props: {
    modelValue: { type: String, default: '' },
    language:   { type: String, default: 'javascript' },
    tema:       { type: String, default: 'dark' },
    fontSize:   { type: Number, default: 14 },
    tabSize:    { type: Number, default: 2 },
    wordWrap:   { type: Boolean, default: false },
  },
  emits: ['update:modelValue', 'cursorChange', 'run'],
  template: `<div ref="el" class="ace-editor-el"></div>`,
  data() {
    return {
      editor: null,
      atualizandoExternamente: false, // evita loop de atualização
    };
  },
  mounted() {
    // Configura caminho base para carregamento de módulos Ace do CDN
    ace.config.set('basePath', 'https://cdnjs.cloudflare.com/ajax/libs/ace/1.23.4/');

    this.editor = ace.edit(this.$refs.el);
    this.editor.setOptions({
      enableBasicAutocompletion: true,
      enableLiveAutocompletion: true,
      enableSnippets: true,
      showPrintMargin: false,
      fontSize: this.fontSize + 'px',
      tabSize: this.tabSize,
      useSoftTabs: true,
      wrap: this.wordWrap,
      scrollPastEnd: 0.3,
    });

    this.aplicarTema();
    this.aplicarModo();

    // Carrega valor inicial sem mover cursor
    this.atualizandoExternamente = true;
    this.editor.setValue(this.modelValue, -1);
    this.atualizandoExternamente = false;

    // Emite mudanças do editor para o pai (v-model)
    this.editor.on('change', () => {
      if (!this.atualizandoExternamente) {
        this.$emit('update:modelValue', this.editor.getValue());
      }
    });

    // Emite posição do cursor
    this.editor.selection.on('changeCursor', () => {
      const p = this.editor.getCursorPosition();
      this.$emit('cursorChange', { linha: p.row + 1, coluna: p.column + 1 });
    });

    // Ctrl+Enter → emite evento 'run'
    this.editor.commands.addCommand({
      name: 'executar',
      bindKey: { win: 'Ctrl-Enter', mac: 'Command-Enter' },
      exec: () => this.$emit('run'),
    });

    // ResizeObserver: redimensiona o Ace quando o container muda de tamanho
    this._ro = new ResizeObserver(() => this.editor?.resize());
    this._ro.observe(this.$refs.el);
  },
  beforeUnmount() {
    this._ro?.disconnect();
    this.editor?.destroy();
  },
  watch: {
    modelValue(novo) {
      if (this.editor && novo !== this.editor.getValue()) {
        this.atualizandoExternamente = true;
        this.editor.setValue(novo, -1);
        this.atualizandoExternamente = false;
      }
    },
    language()  { this.aplicarModo(); },
    tema()      { this.aplicarTema(); },
    fontSize(s) { this.editor?.setFontSize(s + 'px'); },
    tabSize(s)  { this.editor?.setOption('tabSize', s); },
    wordWrap(w) { this.editor?.setOption('wrap', w); },
  },
  methods: {
    aplicarTema() {
      const tema = this.tema === 'dark'
        ? 'ace/theme/monokai'
        : 'ace/theme/github';
      this.editor?.setTheme(tema);
    },
    aplicarModo() {
      const lang = getLinguagem(this.language);
      this.editor?.session.setMode(`ace/mode/${lang.aceMode}`);
    },
    focar() { this.editor?.focus(); },
  },
};

/* ----------------------------------------------------------
   SettingsModal — Modal de configurações do editor
   ---------------------------------------------------------- */
const SettingsModal = {
  name: 'SettingsModal',
  emits: ['close'],
  template: `
    <div class="modal-overlay" @click.self="$emit('close')">
      <div class="modal-box">
        <div class="modal-header">
          <span class="modal-title">⚙️ Configurações do Editor</span>
          <button class="modal-close" @click="$emit('close')">✕</button>
        </div>

        <!-- Tamanho de fonte -->
        <div class="settings-group">
          <label class="settings-label">Tamanho da fonte: {{ store.fontSize }}px</label>
          <input
            type="range" class="settings-range"
            min="10" max="24" step="1"
            :value="store.fontSize"
            @input="store.fontSize = +$event.target.value; salvar()"
          />
          <div class="settings-range-label">
            <span>10px</span><span>24px</span>
          </div>
        </div>

        <!-- Tamanho do tab -->
        <div class="settings-group">
          <label class="settings-label">Espaço do tab</label>
          <select class="settings-select"
            :value="store.tabSize"
            @change="store.tabSize = +$event.target.value; salvar()">
            <option value="2">2 espaços</option>
            <option value="4">4 espaços</option>
            <option value="8">8 espaços</option>
          </select>
        </div>

        <!-- Quebra de linha -->
        <div class="settings-group">
          <label class="settings-label">Quebra de linha automática</label>
          <select class="settings-select"
            :value="store.wordWrap"
            @change="store.wordWrap = $event.target.value === 'true'; salvar()">
            <option value="false">Desativada</option>
            <option value="true">Ativada</option>
          </select>
        </div>

        <!-- Tema do app -->
        <div class="settings-group">
          <label class="settings-label">Tema da interface</label>
          <select class="settings-select"
            :value="store.tema"
            @change="store.tema = $event.target.value; salvar()">
            <option value="dark">Escuro</option>
            <option value="light">Claro</option>
          </select>
        </div>
      </div>
    </div>
  `,
  data() { return { store }; },
  methods: {
    salvar() { salvarPreferencias(); },
  },
};

/* ============================================================
   SEÇÃO 5: APP PRINCIPAL
   Componente raiz com toda a lógica de execução e layout
   ============================================================ */

const App = {
  name: 'App',
  components: { AppToast, EditorPanel, SettingsModal },

  template: `
    <div :class="['app-root', store.tema]">
      <AppToast />

      <!-- ===== NAVBAR ===== -->
      <nav class="navbar">
        <!-- Logo -->
        <div class="navbar-logo">
          <div class="logo-icon">💻</div>
          <span>CodeFlow</span>
        </div>

        <div class="navbar-sep"></div>

        <!-- Seletor de linguagem -->
        <div class="lang-selector">
          <button
            v-for="lang in linguagens"
            :key="lang.id"
            :class="['lang-tab', { active: store.linguagem === lang.id }]"
            @click="trocarLinguagem(lang.id)"
            :title="lang.label"
          >
            <span class="lang-icon">{{ lang.icone }}</span>
            <span>{{ lang.label }}</span>
          </button>
        </div>

        <div class="navbar-spacer"></div>

        <!-- Ações da navbar -->
        <div class="navbar-actions">
          <!-- Executar -->
          <button
            class="nav-btn run-btn"
            :disabled="store.estadoSaida === 'executando'"
            @click="executar"
            title="Executar (Ctrl+Enter)"
          >
            <span v-if="store.estadoSaida === 'executando'" class="btn-spinner"></span>
            <span v-else>▶</span>
            <span>{{ store.estadoSaida === 'executando' ? 'Executando…' : 'Executar' }}</span>
          </button>

          <!-- Compartilhar -->
          <button class="nav-btn" @click="compartilharCodigo" title="Compartilhar código via URL">
            <span>🔗</span>
            <span>Compartilhar</span>
          </button>

          <!-- Download -->
          <button class="nav-btn nav-btn-icon" @click="baixarCodigo" title="Baixar código">📥</button>

          <!-- Configurações -->
          <button class="nav-btn nav-btn-icon" @click="showSettings = true" title="Configurações">⚙️</button>

          <!-- Tema -->
          <button
            class="nav-btn nav-btn-icon"
            @click="alternarTema"
            :title="store.tema === 'dark' ? 'Tema claro' : 'Tema escuro'"
          >{{ store.tema === 'dark' ? '☀️' : '🌙' }}</button>

          <div class="navbar-sep"></div>

          <!-- Voltar ao portfólio -->
          <a href="../../beginner_projects/landing_page/index.html" class="back-btn">
            ← Portfólio
          </a>
        </div>
      </nav>

      <!-- ===== ÁREA PRINCIPAL: EDITOR + DIVISOR + OUTPUT ===== -->
      <div
        class="editor-layout"
        ref="layout"
        @mousemove="onResize"
        @mouseup="stopResize"
        @mouseleave="stopResize"
      >
        <!-- Painel do editor -->
        <div
          class="editor-panel"
          ref="editorPanel"
          :style="{ width: store.editorWidth }"
        >
          <div class="panel-header">
            <div class="panel-title">
              <span>{{ langAtual.icone }}</span>
              arquivo.{{ langAtual.extensao }}
            </div>
            <div class="panel-actions">
              <button class="panel-btn" @click="copiarCodigo" title="Copiar código">📋</button>
              <button class="panel-btn" @click="limparEditor" title="Limpar editor">🗑️</button>
              <button class="panel-btn" @click="restaurarTemplate" title="Restaurar exemplo">↺</button>
            </div>
          </div>

          <!-- Ace Editor -->
          <div class="ace-wrapper">
            <EditorPanel
              ref="editorComp"
              v-model="store.codigo"
              :language="store.linguagem"
              :tema="store.tema"
              :fontSize="store.fontSize"
              :tabSize="store.tabSize"
              :wordWrap="store.wordWrap"
              @cursorChange="onCursorChange"
              @run="executar"
            />
          </div>
        </div>

        <!-- Handle de redimensionamento -->
        <div
          class="resize-handle"
          :class="{ ativo: resizando }"
          @mousedown.prevent="startResize"
        ></div>

        <!-- Painel de saída -->
        <div class="output-panel">
          <!-- Abas Terminal / Prévia -->
          <div class="output-tabs">
            <span class="output-status-dot" :class="store.estadoSaida"></span>

            <button
              :class="['output-tab', { active: store.abaSaida === 'terminal' }]"
              @click="store.abaSaida = 'terminal'"
            >Terminal</button>

            <button
              v-if="linguagemTemPrevia"
              :class="['output-tab', { active: store.abaSaida === 'preview' }]"
              @click="store.abaSaida = 'preview'"
            >Prévia</button>

            <div class="output-spacer"></div>

            <!-- Tempo de execução -->
            <span
              v-if="store.tempoExecucao !== null"
              class="output-tab"
              style="cursor:default; color:var(--text-3);"
            >{{ store.tempoExecucao }}ms</span>

            <button
              v-if="store.saida"
              class="output-clear-btn"
              @click="limparSaida"
            >Limpar</button>
          </div>

          <!-- Conteúdo da aba TERMINAL -->
          <template v-if="store.abaSaida === 'terminal'">
            <!-- Estado idle (sem execução) -->
            <div v-if="store.estadoSaida === 'idle' && !store.saida" class="terminal">
              <div class="terminal-idle">
                <span class="terminal-idle-icon">🚀</span>
                <span class="terminal-idle-title">Pronto para executar</span>
                <span class="terminal-idle-sub">
                  Pressione <strong>Ctrl+Enter</strong> ou clique em
                  <strong style="color:var(--primary);">▶ Executar</strong>
                </span>
              </div>
            </div>

            <!-- Executando -->
            <div v-else-if="store.estadoSaida === 'executando'" class="terminal">
              <div class="terminal-running">
                <div class="terminal-spinner"></div>
                <span>Executando {{ langAtual.label }}…</span>
              </div>
            </div>

            <!-- Saída com resultado -->
            <div v-else class="terminal" ref="terminalEl">
              <div class="terminal-prompt">
                <span class="terminal-prompt-dot">●</span>
                <span>{{ langAtual.label }} — {{ new Date().toLocaleTimeString('pt-BR') }}</span>
                <span
                  :class="['badge', store.estadoSaida === 'sucesso' ? 'badge-success' : 'badge-danger']"
                  style="margin-left:auto;"
                >{{ store.estadoSaida === 'sucesso' ? '✓ OK' : '✗ Erro' }}</span>
              </div>
              <pre
                v-html="saidaFormatada"
                style="white-space:pre-wrap;word-break:break-all;"
              ></pre>
            </div>
          </template>

          <!-- Conteúdo da aba PRÉVIA (HTML/CSS) -->
          <template v-else-if="store.abaSaida === 'preview'">
            <iframe
              v-if="store.htmlPreview"
              class="preview-frame"
              :srcdoc="store.htmlPreview"
              sandbox="allow-scripts allow-same-origin"
            ></iframe>
            <div v-else class="terminal">
              <div class="terminal-idle">
                <span class="terminal-idle-icon">🖼️</span>
                <span class="terminal-idle-title">Execute o código para ver a prévia</span>
              </div>
            </div>
          </template>
        </div>
      </div>

      <!-- ===== BARRA DE STATUS (INFERIOR) ===== -->
      <div class="status-bar">
        <div class="status-item">
          <span>{{ langAtual.icone }}</span>
          <span>{{ langAtual.label }}</span>
        </div>
        <div class="status-sep"></div>
        <div class="status-item">Ln {{ store.cursorLinha }}, Col {{ store.cursorColuna }}</div>
        <div class="status-sep"></div>
        <div class="status-item">{{ linhasTotal }} linhas</div>
        <div class="status-sep"></div>
        <div class="status-item">{{ charsTotal }} chars</div>
        <div class="status-bar-spacer"></div>
        <div class="status-item">Tab: {{ store.tabSize }} esp.</div>
        <div class="status-sep"></div>
        <div class="status-item">UTF-8</div>
        <div class="status-sep"></div>
        <div class="status-item">CodeFlow v1.0</div>
      </div>

      <!-- Modal de configurações -->
      <SettingsModal v-if="showSettings" @close="showSettings = false" />
    </div>
  `,

  data() {
    return {
      store,
      linguagens: LINGUAGENS,
      showSettings: false,

      // Estado do redimensionamento do painel
      resizando: false,
      resizeStartX: 0,
      resizeStartWidth: 0,
    };
  },

  computed: {
    /** Configuração da linguagem atual */
    langAtual() {
      return getLinguagem(store.linguagem);
    },

    /** Indica se a linguagem atual tem modo de prévia (HTML/CSS) */
    linguagemTemPrevia() {
      return ['html', 'css'].includes(store.linguagem);
    },

    /** Total de linhas no editor */
    linhasTotal() {
      return store.codigo.split('\n').length;
    },

    /** Total de caracteres no editor */
    charsTotal() {
      return store.codigo.length;
    },

    /** Saída do terminal formatada com classes de cor por tipo de linha */
    saidaFormatada() {
      if (!store.saida) return '';
      return store.saida
        .split('\n')
        .map(linha => {
          // Escapa HTML
          const esc = linha
            .replace(/&/g, '&amp;')
            .replace(/</g, '&lt;')
            .replace(/>/g, '&gt;');
          // Aplica classe por tipo
          if (/^(❌|Error|Traceback|SyntaxError|TypeError|ValueError|ReferenceError|NameError|AttributeError|ImportError|RuntimeError|Exception)/i.test(linha)) {
            return `<span class="line-error">${esc}</span>`;
          }
          if (/^(⚠️|Warning|warn:)/i.test(linha)) {
            return `<span class="line-warn">${esc}</span>`;
          }
          if (/^(ℹ️|Info:|note:)/i.test(linha)) {
            return `<span class="line-info">${esc}</span>`;
          }
          if (/^\s*(at |#\d|\^)/.test(linha)) {
            return `<span class="line-dim">${esc}</span>`;
          }
          return `<span class="line-normal">${esc}</span>`;
        })
        .join('\n');
    },
  },

  watch: {
    // Sincroniza classe do body com o tema
    'store.tema': {
      immediate: true,
      handler(tema) {
        document.body.className = tema;
      },
    },
  },

  methods: {
    /* ---------- Execução de código ---------- */

    async executar() {
      if (store.estadoSaida === 'executando') return;

      const lang = this.langAtual;

      // Linguagens de prévia (HTML/CSS): renderiza em iframe
      if (!lang.pistonLang && (lang.id === 'html' || lang.id === 'css')) {
        store.htmlPreview  = prepararPrevia(store.codigo, lang.id);
        store.abaSaida     = 'preview';
        store.saida        = `Prévia de ${lang.label} gerada.`;
        store.estadoSaida  = 'sucesso';
        store.tempoExecucao = 0;
        return;
      }

      // Inicia estado de execução
      store.estadoSaida   = 'executando';
      store.saida         = '';
      store.tempoExecucao = null;
      store.abaSaida      = 'terminal';

      const inicio = performance.now();

      try {
        let resultado;

        if (lang.id === 'javascript') {
          // Executa no browser (sem internet)
          resultado = executarJavaScript(store.codigo);

        } else if (lang.id === 'python') {
          // Executa no browser via Pyodide/WebAssembly (sem internet)
          // Primeiro acesso: baixa ~10 MB e fica em cache
          if (!_pyodide && !_pyodidePromise) {
            mostrarToast('Carregando Python… (somente na 1ª vez)', 'info');
          }
          resultado = await executarPythonBrowser(store.codigo);

        } else if (lang.id === 'typescript') {
          // Transpila para JS via TypeScript compiler (CDN) e executa no browser
          if (!_tsCarregado) {
            mostrarToast('Carregando compilador TypeScript…', 'info');
          }
          resultado = await executarTypeScriptBrowser(store.codigo);

        } else {
          // C++ e Java: envia para servidores Piston API
          resultado = await executarViaPiston(store.codigo, lang);
        }

        const ms = Math.round(performance.now() - inicio);

        store.saida         = resultado.saida;
        store.estadoSaida   = resultado.sucesso ? 'sucesso' : 'erro';
        store.tempoExecucao = ms;

        // Scroll automático ao fim do terminal
        this.$nextTick(() => {
          if (this.$refs.terminalEl) {
            this.$refs.terminalEl.scrollTop = this.$refs.terminalEl.scrollHeight;
          }
        });

      } catch (erro) {
        const ms = Math.round(performance.now() - inicio);
        store.saida         = `❌ ${erro.message}`;
        store.estadoSaida   = 'erro';
        store.tempoExecucao = ms;
      }
    },

    /* ---------- Troca de linguagem ---------- */

    trocarLinguagem(id) {
      if (store.linguagem === id) return;
      store.linguagem   = id;
      store.codigo      = TEMPLATES[id] ?? '';
      store.saida       = '';
      store.estadoSaida = 'idle';
      store.htmlPreview = '';
      store.abaSaida    = 'terminal';
      store.tempoExecucao = null;
    },

    /* ---------- Ações do painel do editor ---------- */

    copiarCodigo() {
      navigator.clipboard.writeText(store.codigo).then(() => {
        mostrarToast('Código copiado!', 'success');
      });
    },

    limparEditor() {
      store.codigo = '';
      this.$refs.editorComp?.focar();
    },

    restaurarTemplate() {
      store.codigo = TEMPLATES[store.linguagem] ?? '';
      mostrarToast('Template restaurado.', 'info');
    },

    limparSaida() {
      store.saida        = '';
      store.estadoSaida  = 'idle';
      store.htmlPreview  = '';
      store.tempoExecucao = null;
    },

    /* ---------- Compartilhar / Download ---------- */

    compartilharCodigo() { compartilharCodigo(); },
    baixarCodigo()       { baixarCodigo(); },

    /* ---------- Cursor ---------- */

    onCursorChange({ linha, coluna }) {
      store.cursorLinha  = linha;
      store.cursorColuna = coluna;
    },

    /* ---------- Tema ---------- */

    alternarTema() {
      store.tema = store.tema === 'dark' ? 'light' : 'dark';
      salvarPreferencias();
    },

    /* ---------- Redimensionamento do split-pane ---------- */

    startResize(e) {
      this.resizando        = true;
      this.resizeStartX     = e.clientX;
      this.resizeStartWidth = this.$refs.editorPanel?.offsetWidth ?? 0;
    },

    onResize(e) {
      if (!this.resizando) return;
      const totalW = this.$refs.layout?.offsetWidth ?? 1;
      const dx     = e.clientX - this.resizeStartX;
      const novaW  = Math.min(Math.max(this.resizeStartWidth + dx, 180), totalW - 180);
      store.editorWidth = (novaW / totalW * 100).toFixed(2) + '%';
    },

    stopResize() {
      this.resizando = false;
    },
  },
};

/* ============================================================
   SEÇÃO 6: INICIALIZAÇÃO
   ============================================================ */

// Carrega preferências salvas (tema, fontSize, etc.)
carregarPreferencias();

// Restaura código de link compartilhado (se presente na URL)
carregarDaURL();

// Aplica tema inicial ao body
document.body.className = store.tema;

// Monta a aplicação Vue
Vue.createApp(App).mount('#app');
