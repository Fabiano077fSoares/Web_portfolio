# 📝 App de Notas com Markdown

Um aplicativo moderno de anotações com suporte completo a Markdown, organização em pastas e alternância de temas (claro/escuro). Construído com foco em produtividade e uma interface de usuário agradável.

## ✨ Funcionalidades

- **Editor Markdown**: Escreva suas notas usando a sintaxe clássica do Markdown e veja o resultado renderizado instantaneamente.
- **Organização por Pastas**: Crie, renomeie e exclua pastas para manter suas notas organizadas.
- **Gestão de Notas**: Crie novas notas dentro das pastas, edite o conteúdo e exclua quando não precisar mais.
- **Tema Escuro/Claro**: Alternância suave entre temas, com o modo escuro como padrão para maior conforto visual.
- **Persistência Local**: Todas as suas notas, pastas e preferências de tema são salvas automaticamente no seu navegador via `localStorage`.
- **Busca Rápida**: Encontre rapidamente a nota que você precisa.
- **Design Responsivo**: Funciona perfeitamente em telas de desktop, tablets e smartphones (Mobile-first).

## 🛠️ Tecnologias Utilizadas

- **HTML5**: Estrutura semântica do aplicativo.
- **CSS3 (Vanilla)**: Design system moderno, variáveis CSS para temas, Flexbox/Grid para layout fluido e Glassmorphism.
- **JavaScript (Vanilla)**: Lógica principal, manipulação do DOM e persistência no LocalStorage.
- **Marked.js**: Biblioteca utilizada para o parsing rápido e seguro de Markdown para HTML.
- **Phosphor Icons**: Ícones modernos e consistentes.

## 🚀 Como Usar o App

1.  **Crie uma Pasta**: Na barra lateral esquerda, clique no ícone de pasta com um "+" (`Nova Pasta`). Dê um nome para o seu conjunto de notas.
2.  **Selecione a Pasta**: Clique na pasta recém-criada na lista para abri-la. O título acima da lista de notas mudará para o nome da pasta.
3.  **Crie uma Nota**: Com a pasta selecionada, clique no ícone de arquivo com um "+" (`Nova Nota`).
4.  **Edite o Título**: Clique no texto "Nova Nota" no topo do editor para dar um título à sua anotação.
5.  **Escreva em Markdown**: Digite o conteúdo na área escura ("Markdown"). O lado direito ("Visualização") atualizará automaticamente em tempo real!
6.  **Busca**: Use a barra de pesquisa no topo da barra lateral para encontrar rapidamente notas de qualquer pasta pelo título ou conteúdo.
7.  **Alterne o Tema**: Clique no ícone de sol/lua (🌤️/🌙) no topo da barra lateral (ou cabeçalho no mobile) para mudar entre o tema claro e escuro.

## 📝 Guia Básico de Markdown

O Markdown permite que você formate textos rapidamente apenas usando símbolos comuns do teclado. Experimente usar a sintaxe abaixo no editor:

### Títulos
Use `#` para criar títulos.
```markdown
# Título Principal (H1)
## Subtítulo (H2)
### Tópico Menor (H3)
```

### Formatação de Texto
```markdown
**Texto em negrito**
*Texto em itálico*
~~Texto rasurado~~
```

### Listas
```markdown
- Item de lista com marcadores
- Outro item
  - Sub-item (adicione dois espaços antes do hífen)

1. Lista numerada
2. Segundo item
3. Terceiro item
```

### Citações e Códigos
```markdown
> Isso é um bloco de citação. Muito útil para destacar frases.

Para pequenos códigos no meio do texto, use crases: `console.log("Olá")`.

Para blocos de código grandes, use três crases:
```javascript
function saudacao() {
    alert("Bem-vindo ao Markdown!");
}
```

### Links e Tabelas
```markdown
[Clique aqui para acessar o Google](https://google.com)

| Coluna 1 | Coluna 2 |
| -------- | -------- |
| Linha 1  | Valor 1  |
| Linha 2  | Valor 2  |
```

---
*Projeto desenvolvido para integrar o portfólio web de aplicações front-end.*
