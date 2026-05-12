import { base44 } from "@/api/base44Client";

/**
 * Registra uma movimentação no log centralizado.
 * @param {Object} params
 * @param {string} params.tipo - Tipo da movimentação
 * @param {string} params.descricao - Descrição legível
 * @param {string} [params.referencia_id] - ID do registro relacionado
 * @param {string} [params.referencia_tipo] - Tipo do registro (Comanda, Pedido, etc)
 * @param {Object} [params.operador] - Objeto do operador logado
 * @param {number} [params.valor] - Valor financeiro (se aplicável)
 * @param {Object} [params.dados_extras] - Dados adicionais
 */
export async function logMovimentacao({ tipo, descricao, referencia_id, referencia_tipo, operador, valor, dados_extras }) {
  try {
    await base44.entities.MovimentacaoLog.create({
      tipo,
      descricao,
      referencia_id: referencia_id || "",
      referencia_tipo: referencia_tipo || "",
      operador_id: operador?.id || "",
      operador_nome: operador?.nome || "Sistema",
      valor: valor || 0,
      dados_extras: dados_extras || {},
    });
  } catch (e) {
    // Log silencioso - não bloqueia o fluxo principal
    console.warn("Falha ao registrar log:", e);
  }
}