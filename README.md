# Gerador de Recibo (React + Vite)

Aplicação frontend de página única para gerar um recibo em PDF a partir de:
- Nome do vendedor
- Nome do cliente
- Produto vendido
- Data do recibo

Sem backend, sem Docker. Pronta para build e deploy na Vercel.

## Requisitos
- Node.js 18+ (recomendado 18 LTS ou superior)

## Rodar localmente
```powershell
# Dentro da pasta do projeto
npm install
npm run dev
```
Abra o endereço exibido no terminal (ex.: http://localhost:5173).

## Gerar build de produção
```powershell
npm run build
npm run preview
```
O build será gerado na pasta `dist`.

## Deploy na Vercel
Você pode importar este repositório diretamente na Vercel. Configure:
- Build Command: `npm run build`
- Output Directory: `dist`

Ou via CLI da Vercel (opcional):
```powershell
# Se ainda não tiver a CLI
npm i -g vercel
vercel
# Responda o assistente e confirme as opções
```

## Uso
1. Preencha os campos do formulário (vendedor, cliente, produto, data).
2. Clique em "Concluído".
3. O PDF será gerado e baixado automaticamente.

## Notas
- O PDF é gerado no navegador usando `html2canvas` + `jspdf`.
- O layout do recibo foi pensado para uma página A4, com visual moderno.