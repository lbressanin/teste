/**
 * KitchenPrint - Funções de impressão térmica 80mm via window.print()
 */

function openPrintWindow(html, title) {
  const win = window.open("", "_blank", "width=340,height=600");
  win.document.write(html);
  win.document.close();
  win.focus();
  setTimeout(() => {
    win.print();
    win.close();
  }, 400);
}

const baseStyle = `
  @page { margin: 4mm; size: 80mm auto; }
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: 'Courier New', Courier, monospace; font-size: 11pt; width: 72mm; color: #000; }
  .center { text-align: center; }
  .bold { font-weight: bold; }
  .big { font-size: 20pt; font-weight: bold; }
  .line { border-top: 1px dashed #000; margin: 6px 0; }
  table { width: 100%; border-collapse: collapse; }
  td { vertical-align: top; }
  .total-row td { font-weight: bold; font-size: 13pt; border-top: 1px solid #000; padding-top: 4px; }
  @media print { body { -webkit-print-color-adjust: exact; } }
`;

function now() {
  const d = new Date();
  return {
    date: d.toLocaleDateString("pt-BR"),
    time: d.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" }),
  };
}

function itemsHtml(items) {
  return items
    .map(
      (item) => `
      <tr>
        <td style="padding:2px 0;">${item.quantity}x ${item.product_name}</td>
        <td style="text-align:right;padding:2px 0;">R$ ${item.total.toFixed(2)}</td>
      </tr>`
    )
    .join("");
}

/** Via cozinha — lançamento de comanda (sem pagamento) */
export function printKitchenComanda(comanda) {
  const { date, time } = now();
  const num = String(comanda.number).padStart(3, "0");

  const html = `<!DOCTYPE html><html><head><meta charset="UTF-8"/><title>Comanda #${num}</title>
  <style>${baseStyle}</style></head><body>
  <div class="center bold" style="font-size:14pt;">VIA COZINHA</div>
  <div class="line"></div>
  <div class="center big">COMANDA: ${num}</div>
  <div class="line"></div>
  <div>${date} &nbsp; ${time}</div>
  <div class="line"></div>
  <table>
    <thead><tr><td class="bold">ITEM</td><td class="bold" style="text-align:right;">VALOR</td></tr></thead>
    <tbody>${itemsHtml(comanda.items || [])}</tbody>
    <tfoot><tr class="total-row"><td>TOTAL ATÉ AGORA</td><td style="text-align:right;">R$ ${(comanda.total_amount || 0).toFixed(2)}</td></tr></tfoot>
  </table>
  <div class="line"></div>
  <div class="center" style="font-size:9pt;">*** COZINHA ***</div>
  <br/><br/>
  </body></html>`;

  openPrintWindow(html, `Comanda #${num}`);
}

/** Consumo completo — para o caixa imprimir antes de fechar */
export function printConsumo(comanda) {
  const { date, time } = now();
  const num = String(comanda.number).padStart(3, "0");

  const paymentLabels = {
    dinheiro: "DINHEIRO", credito: "CARTÃO CRÉDITO",
    debito: "CARTÃO DÉBITO", pix: "PIX",
  };

  const html = `<!DOCTYPE html><html><head><meta charset="UTF-8"/><title>Consumo Comanda #${num}</title>
  <style>${baseStyle}</style></head><body>
  <div class="center bold" style="font-size:14pt;">CONSUMO</div>
  <div class="line"></div>
  <div class="center big">COMANDA: ${num}</div>
  <div class="line"></div>
  <div>${date} &nbsp; ${time}</div>
  <div class="line"></div>
  <table>
    <thead><tr><td class="bold">ITEM</td><td class="bold" style="text-align:right;">VALOR</td></tr></thead>
    <tbody>${itemsHtml(comanda.items || [])}</tbody>
    <tfoot><tr class="total-row"><td>TOTAL</td><td style="text-align:right;">R$ ${(comanda.total_amount || 0).toFixed(2)}</td></tr></tfoot>
  </table>
  <div class="line"></div>
  ${comanda.payment_method ? `<div>PGTO: ${paymentLabels[comanda.payment_method] || comanda.payment_method}</div><div class="line"></div>` : ""}
  <div class="center" style="font-size:9pt;">*** OBRIGADO ***</div>
  <br/><br/>
  </body></html>`;

  openPrintWindow(html, `Consumo Comanda #${num}`);
}

/** Legado — mantém compatibilidade com TicketModal/NfceModal antigo */
export function printKitchenOrder(order) {
  printKitchenComanda({
    number: order.ticket_number,
    items: order.items,
    total_amount: order.total_amount,
    payment_method: order.payment_method,
  });
}