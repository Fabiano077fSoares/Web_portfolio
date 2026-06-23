# 🌐 Hub do Portfólio | Desenvolvedor Web

Este é o projeto central que organiza e apresenta uma jornada de **28 projetos** de desenvolvimento web, divididos por níveis de complexidade. É a "vitrine" que integra todas as aplicações do portfólio.

![Portfolio Preview](preview.png)

## ✨ Funcionalidades do Hub

### Experiência do Usuário (UX/UI)
- 🏢 **Arquitetura Modular**: Atua como um orquestrador para sub-projetos independentes.
- 🔍 **Filtragem Dinâmica**: Sistema de filtros via JavaScript para alternar entre projetos **Iniciante**, **Intermediário** e **Avançado**.
- 🧪 **Scroll Reveal**: Elementos que surgem suavemente conforme o usuário navega pela página.
- 📱 **Design Responsivo Premium**: Adaptabilidade total de telas mobile até monitores ultrawide.

### Efeitos de Engenharia Civil (Design System)
- 💎 **Glassmorphism**: Uso intensivo de transparências e `backdrop-filter` para um visual moderno.
- 🌈 **Gradient Orbs**: Esferas de gradiente animadas com efeito parallax controlado pelo mouse.
- 🧊 **3D Hover Cards**: Efeito de perspectiva 3D nos cards de projeto que reagem ao movimento do cursor.

## 📁 Estrutura do Ecossistema

O hub centraliza os acessos para as subpastas do repositório:

```
beginner_projects/
├── landing_page/      # 📂 Este projeto (O Hub)
├── calculadora/       # 📂 Sub-projeto 01
├── lista_tarefas/     # 📂 Sub-projeto 02
├── gerador_senhas/    # 📂 Sub-projeto 03
└── ...                # 📂 Demais projetos em construção
```

## 🛠️ Tecnologias Utilizadas

- **HTML5**: Estrutura semântica v5.
- **CSS3 Moderno**: 
    - Custom Properties (Variáveis) para fácil manutenção de temas.
    - Grid & Flexbox para layouts complexos.
    - Animações complexas e efeitos de blur.
- **Vanilla JavaScript**: 
    - Intersection Observer API para performance em animações de scroll.
    - Manipulação de DOM para filtragem em tempo real.
    - Custom Cursor e efeitos de Parallax.

## 🚀 Como Adicionar um Novo Projeto

1.  Crie a pasta do projeto no nível raiz de `beginner_projects/`.
2.  No `index.html` da `landing_page`, localize a seção de projetos correspondente ao nível.
3.  Duplique um `<article class="project-card">`.
4.  Atualize o `href` do cartão para apontar para `../seu_novo_projeto/index.html`.
5.  Adicione a tag correspondente (`data-level="beginner|intermediate|advanced"`).

---

**Desenvolvido com ❤️ para demonstrar a evolução técnica contínua.**
