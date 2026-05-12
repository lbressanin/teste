/**
 * Integração com ACBrMonitor (servidor local open source)
 * Documentação: https://acbr.sourceforge.io/ACBrMonitor/
 *
 * O ACBrMonitor deve estar rodando na máquina do caixa.
 * Por padrão escuta em localhost:9000 (HTTP) ou via TCP.
 *
 * Usamos a interface HTTP do ACBrMonitor (modo WebServer).
 * Certifique-se que o ACBrMonitor está configurado em modo HTTP.
 */

const paymentCodeMap = {
  dinheiro: "01",
  credito: "03",
  debito: "04",
  pix: "17",
};

/**
 * Monta o XML NFC-e no formato esperado pelo ACBrMonitor
 * O ACBrMonitor aceita INI (texto) ou XML diretamente.
 * Aqui usamos o formato INI do ACBrMonitor para emissão de NFC-e.
 */
function buildNfceIni(order, cpf = "") {
  const now = new Date();
  const dtEmissao = now.toISOString().replace("T", " ").substring(0, 19);
  const pagCodigo = paymentCodeMap[order.payment_method] || "99";

  let ini = `[NFe]
Versao=4.00
Modelo=65
Serie=001
TpEmis=1
FinNFe=1
IndFinal=1
IndPres=1
NatOp=VENDA
DtEmissao=${dtEmissao}
`;

  // Destinatário (CPF opcional)
  if (cpf && cpf.replace(/\D/g, "").length === 11) {
    ini += `\n[Destinatario]\nCPF=${cpf.replace(/\D/g, "")}\n`;
  }

  // Itens
  order.items.forEach((item, idx) => {
    const n = idx + 1;
    ini += `
[Item${n}]
CodProd=${item.product_id?.substring(0, 20) || String(n).padStart(4, "0")}
Descricao=${item.product_name}
Qtde=${item.quantity}
vUnCom=${item.unit_price.toFixed(2)}
vProd=${item.total.toFixed(2)}
CFOP=5102
uCom=UN
uTrib=UN
QtdTrib=${item.quantity}
vUnTrib=${item.unit_price.toFixed(2)}
indTot=1
`;
  });

  // Pagamento
  ini += `
[Pagamento]
vTroco=0.00

[FormaPagamento1]
tPag=${pagCodigo}
vPag=${order.total_amount.toFixed(2)}
`;

  return ini;
}

/**
 * Hook para comunicar com ACBrMonitor via HTTP
 */
export function useACBrMonitor(host = "localhost", port = "9000") {
  const baseUrl = `http://${host}:${port}`;

  const emitirNfce = async (order, cpf = "") => {
    const ini = buildNfceIni(order, cpf);

    // ACBrMonitor HTTP API: POST /NFe/Emitir
    // O corpo é o INI em texto plano
    const response = await fetch(`${baseUrl}/NFe/Emitir`, {
      method: "POST",
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        Accept: "application/json",
      },
      body: ini,
    });

    if (!response.ok) {
      const text = await response.text();
      return { success: false, error: `ACBrMonitor respondeu: ${response.status} - ${text}` };
    }

    const text = await response.text();

    // ACBrMonitor retorna texto com resultado
    // Formato: "OK - Nota Autorizada - chave: 12345..."
    if (text.toUpperCase().includes("OK") || text.toUpperCase().includes("AUTORIZADA")) {
      // Tenta extrair chave de acesso (44 dígitos)
      const chaveMatch = text.match(/\d{44}/);
      return {
        success: true,
        chaveAcesso: chaveMatch ? chaveMatch[0] : "",
        raw: text,
      };
    }

    return {
      success: false,
      error: text || "Resposta inesperada do ACBrMonitor",
    };
  };

  return { emitirNfce };
}