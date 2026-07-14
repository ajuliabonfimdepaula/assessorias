# Criador de Carrossel para Instagram ✦

App simples que roda no navegador para montar carrosséis lindos e baixar as imagens já no tamanho certo do Instagram — pensado para quem cria conteúdo (social media, dicas, frases).

## Como usar

1. Abra o arquivo `index.html` no navegador (é só dar dois cliques).
2. Escolha um **estilo** (tema de cores/fontes) e o **formato** (Retrato 4:5 ou Quadrado 1:1).
3. Coloque o seu **@** — ele aparece no rodapé de cada slide.
4. Monte seus **slides**: adicione, reordene (↑ ↓), exclua (✕) e edite o texto no painel da esquerda.
   - **Capa**: etiqueta + título grande + subtítulo (com o "arrasta →").
   - **Conteúdo**: número do passo + título + texto.
   - **Final / CTA**: chamada pra seguir, salvar e compartilhar.
5. Clique em **Baixar carrossel completo** para salvar todas as imagens (uma por slide).

## Tamanhos

- **Retrato 4:5** → 1080 × 1350 px (recomendado, ocupa mais tela no feed).
- **Quadrado 1:1** → 1080 × 1080 px.

## Detalhes técnicos

- Sem instalação, sem servidor, sem dependências — só HTML, CSS e JavaScript.
- As imagens são desenhadas em `<canvas>` e exportadas como PNG de alta resolução.
- As fontes vêm do Google Fonts (precisa de internet na primeira carga).

## Rodar localmente (opcional)

Basta abrir o `index.html`. Se preferir servir por HTTP:

```bash
python3 -m http.server 8000
# abra http://localhost:8000
```
