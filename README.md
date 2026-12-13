# Dra. Bianca Apoyná · Landing page

Site de apresentação da Dra. Bianca Apoyná, cirurgiã-dentista especializada em harmonização orofacial.
HTML, CSS e JavaScript puros, sem etapa de build. Publicado na Vercel.

## Estrutura

```
index.html            página principal
resultados.html       página de resultados (carrossel com filtro por procedimento)
manifest.webmanifest  ícone e atalho para o celular
robots.txt            orientação para o Google (aponta o sitemap)
sitemap.xml           lista de páginas para o Google
css/style.css         visual (cores e fontes nas variáveis do começo)
js/main.js            comportamento: galeria, menu, animações, links de WhatsApp e Instagram
assets/img/           imagens usadas no site
assets/logo/          logos e ícones
```

## Onde alterar

| O quê | Onde |
| --- | --- |
| Textos | `index.html` e `resultados.html` |
| Telefone e Instagram | `js/main.js` (`CONFIG`, no começo) |
| Fotos de resultados | `js/main.js` (lista `GALLERY`) e arquivos em `assets/img/` |
| Cores e fontes | `css/style.css` (variáveis no começo) |

## Publicação

Cada envio para a branch `main` é publicado automaticamente pela Vercel.
Originais, fotos sem uso e outros materiais de trabalho ficam fora do repositório (pasta `Material-original`, ignorada pelo Git).
