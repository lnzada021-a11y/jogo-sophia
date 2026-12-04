# Para Sophia

Um ateliê de desenho com aquarela digital feito com React, TypeScript, Vite e
Tailwind CSS.

## Como executar no VS Code

### Requisitos

- [Node.js](https://nodejs.org/) 20 ou mais recente
- npm (instalado junto com o Node.js)

### Passo a passo

1. Baixe ou copie esta pasta para o seu computador.
2. Abra a pasta no VS Code.
3. Abra o terminal integrado (`Terminal` > `Novo terminal`).
4. Instale as dependências:

   ```bash
   npm install
   ```

5. Inicie o projeto:

   ```bash
   npm run dev
   ```

6. Abra no navegador o endereço exibido no terminal, normalmente
   `http://localhost:5173`.

Para encerrar, pressione `Ctrl + C` no terminal.

## Gerar uma versão de produção

```bash
npm run build
npm run preview
```

Os arquivos prontos para publicação serão gerados na pasta `dist`.

## Estrutura principal

- `src/App.tsx`: telas, ferramentas e lógica do quadro de desenho
- `src/index.css`: Tailwind CSS e fontes
- `src/main.tsx`: inicialização do React
- `index.html`: página HTML principal
- `vite.config.ts`: configuração local do Vite

O aplicativo não depende do Figma para funcionar. A fonte é carregada pelo
Google Fonts, então sem internet o jogo continua funcionando, mas usa a fonte
alternativa do sistema.
