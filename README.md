# Rota 155 Distribuidora de Bebidas — site (versão 1)

Proposta de novo site para a **Rota 155 Distribuidora de Bebidas** (Seara - SC).
Site estático: HTML, CSS e JavaScript puros, sem dependências e sem etapa de build.

## Estrutura

```
index.html        página única
styles.css        visual (preto + amarelo, responsivo PC/celular)
script.js         menu, abas de produtos, vídeos, modal do YouTube
assets/
  img/            logo, fotos, logos de marcas e clientes (já otimizados)
  video/          vídeos de fundo (só carregam no PC)
```

## Como ver no computador

Abra o `index.html` no navegador. Para testar tudo (vídeos, abas), use um servidor local, por exemplo:

```
npx serve .
```

## Publicar no GitHub Pages

1. Suba estes arquivos para um repositório.
2. No GitHub: **Settings → Pages → Branch: `main` / pasta `/ (root)` → Save**.
3. O site fica em `https://SEU-USUARIO.github.io/NOME-DO-REPOSITORIO/`.

### Depois de publicar
No `index.html`, troque o `og:image` pelo endereço completo da imagem
(ex.: `https://SEU-USUARIO.github.io/NOME-DO-REPOSITORIO/assets/img/cartao-rota155.jpg`)
para a foto aparecer na prévia do link no WhatsApp.

## Contatos usados no site

- WhatsApp: (49) 99979-4941 · Telefone: (49) 99997-3639
- Instagram: @rota155distribuidora
- Endereço: Rua Cilo Antônio Perim, 227, Bairro São João, Seara - SC
