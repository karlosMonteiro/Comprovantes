import { useMemo, useRef, useState } from 'react'
import html2canvas from 'html2canvas'
import jsPDF from 'jspdf'

function todayISO() {
  const d = new Date()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${d.getFullYear()}-${m}-${day}`
}

export default function App() {
  const [vendedor, setVendedor] = useState('')
  const [cliente, setCliente] = useState('')
  const [produto, setProduto] = useState('')
  const [dataRecibo, setDataRecibo] = useState(todayISO())
  const [valorCompra, setValorCompra] = useState('')
  const [valorPago, setValorPago] = useState('')
  const [loadingPDF, setLoadingPDF] = useState(false)
  const receiptRef = useRef(null)

  const canGenerate = vendedor && cliente && produto && dataRecibo && valorCompra !== '' && valorPago !== ''

  function parseBRL(input) {
    if (input === null || input === undefined) return NaN
    const s = String(input).trim().replace(/\s+/g, '')
    if (!s) return NaN
    // Permite vírgula como separador decimal
    const normalized = s.replace(/\./g, '').replace(',', '.')
    const n = Number(normalized)
    return Number.isFinite(n) ? n : NaN
  }

  function fmtBRL(n) {
    if (!Number.isFinite(n)) return '—'
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(n)
  }

  const valorCompraNum = useMemo(() => parseBRL(valorCompra), [valorCompra])
  const valorPagoNum = useMemo(() => parseBRL(valorPago), [valorPago])
  const trocoNum = useMemo(() => {
    if (!Number.isFinite(valorCompraNum) || !Number.isFinite(valorPagoNum)) return NaN
    return valorPagoNum - valorCompraNum
  }, [valorCompraNum, valorPagoNum])

  const dataFormatada = useMemo(() => {
    try {
      return new Date(dataRecibo).toLocaleDateString('pt-BR', {
        day: '2-digit', month: '2-digit', year: 'numeric'
      })
    } catch {
      return dataRecibo
    }
  }, [dataRecibo])

  async function gerarPDF(e) {
    e.preventDefault()
    if (!canGenerate || !receiptRef.current) return
    setLoadingPDF(true)
    try {
      // Garante que o layout do recibo terminou de renderizar antes da captura
      await new Promise(requestAnimationFrame)
      await new Promise((res) => setTimeout(res, 50))
      // Aumenta a escala para melhor qualidade
      const canvas = await html2canvas(receiptRef.current, { scale: 2, backgroundColor: '#ffffff' })
      const imgData = canvas.toDataURL('image/png')

      const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
      const pageWidth = pdf.internal.pageSize.getWidth()
      const pageHeight = pdf.internal.pageSize.getHeight()

      const imgProps = pdf.getImageProperties(imgData)
      const pdfWidth = pageWidth
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width

      if (pdfHeight <= pageHeight) {
        pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight)
      } else {
        // Quebra em múltiplas páginas se necessário
        let remainingHeight = pdfHeight
        let position = 0
        while (remainingHeight > 0) {
          pdf.addImage(imgData, 'PNG', 0, position, pdfWidth, pdfHeight)
          remainingHeight -= pageHeight
          position -= pageHeight
          if (remainingHeight > 0) pdf.addPage()
        }
      }

      const nomeArquivoSeguro = `${cliente}`.trim().toLowerCase().replace(/\s+/g, '-') || 'cliente'
      const dataArquivo = dataFormatada.replace(/\//g, '-')
      pdf.save(`recibo-${nomeArquivoSeguro}-${dataArquivo}.pdf`)
    } catch (err) {
      console.error(err)
      alert('Não foi possível gerar o PDF. Verifique os dados e tente novamente.')
    } finally {
      setLoadingPDF(false)
    }
  }

  return (
    <div className="page">
      <div className="card">
        <h1 className="title">Gerador de Recibo</h1>
        <p className="subtitle">Preencha os dados e gere um PDF bonito de recibo.</p>

        <form className="form" onSubmit={gerarPDF}>
          <div className="field">
            <label>Nome do vendedor</label>
            <input
              type="text"
              placeholder="Ex: Carlos"
              value={vendedor}
              onChange={(e) => setVendedor(e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label>Nome do cliente</label>
            <input
              type="text"
              placeholder="Ex: Ana Souza"
              value={cliente}
              onChange={(e) => setCliente(e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label>Produto vendido</label>
            <input
              type="text"
              placeholder="Ex: Notebook XYZ"
              value={produto}
              onChange={(e) => setProduto(e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label>Data do recibo</label>
            <input
              type="date"
              value={dataRecibo}
              onChange={(e) => setDataRecibo(e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label>Valor da compra</label>
            <input
              type="text"
              inputMode="decimal"
              placeholder="Ex: 1499,90"
              value={valorCompra}
              onChange={(e) => setValorCompra(e.target.value)}
              required
            />
          </div>

          <div className="field">
            <label>Valor pago</label>
            <input
              type="text"
              inputMode="decimal"
              placeholder="Ex: 1500,00"
              value={valorPago}
              onChange={(e) => setValorPago(e.target.value)}
              required
            />
          </div>

          <button className="button" type="submit" disabled={!canGenerate || loadingPDF}>
            {loadingPDF ? 'Gerando...' : 'Concluído'}
          </button>
        </form>
      </div>

      {/* Recibo renderizado fora da tela para captura em alta qualidade */}
      <div className="print-area" aria-hidden>
        <div className="receipt" ref={receiptRef}>
          <div className="receipt-header">
            <div className="brand">
              <div className="logo">💳</div>
              <div className="brand-text">
                <div className="brand-name">Sistema de Vendas</div>
                <div className="brand-sub">Recibo de Venda</div>
              </div>
            </div>
            <div className="receipt-meta">
              <div><strong>Data:</strong> {dataFormatada}</div>
              <div><strong>Recibo Nº:</strong> {new Date().getTime().toString().slice(-8)}</div>
            </div>
          </div>

          <div className="divider" />

          <div className="info-grid">
            <div className="info-item">
              <div className="label">Vendedor</div>
              <div className="value">{vendedor}</div>
            </div>
            <div className="info-item">
              <div className="label">Cliente</div>
              <div className="value">{cliente}</div>
            </div>
          </div>

          <div className="table">
            <div className="table-header">
              <div>Produto</div>
              <div className="right">Qtd</div>
            </div>
            <div className="table-row">
              <div>{produto}</div>
              <div className="right">1</div>
            </div>
            <div className="table-footer">
              <div className="spacer" />
              <div className="row">
                <div className="label">Valor da compra</div>
                <div className="value">{fmtBRL(valorCompraNum)}</div>
              </div>
              <div className="row">
                <div className="label">Valor pago</div>
                <div className="value">{fmtBRL(valorPagoNum)}</div>
              </div>
              <div className="row total">
                <div className="label">Troco</div>
                <div className="value">{fmtBRL(trocoNum)}</div>
              </div>
            </div>
          </div>

          <div className="notes">
            <div><strong>Observação:</strong> Obrigado pela preferência! Este documento comprova a venda do produto acima descrito.</div>
          </div>

          <div className="signature-area">
            <div className="signature-line" />
            <div className="signature-label">Assinatura do vendedor</div>
          </div>

          <div className="footer">
            <div>Gerado por {vendedor} • {new Date().toLocaleString('pt-BR')}</div>
          </div>
        </div>
      </div>
    </div>
  )
}
