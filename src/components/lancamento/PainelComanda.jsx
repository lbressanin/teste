import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, Printer, X, ClipboardList, History, ShoppingCart } from "lucide-react";
import CartItem from "@/components/pos/CartItem";
import { cn } from "@/lib/utils";
import { formatDistanceToNow } from "date-fns";
import { ptBR } from "date-fns/locale";

const statusConfig = {
  preparando: { label: "Preparando", className: "bg-amber-100 text-amber-700 border-amber-300" },
  pronto: { label: "Pronto", className: "bg-green-100 text-green-700 border-green-300" },
};

export default function PainelComanda({ comanda, localItems, onUpdateQty, onRemove, onLancar, saving, comandaTotal, pedidos = [], onClose }) {
  const [tab, setTab] = useState("carrinho"); // carrinho | historico

  const localTotal = localItems.reduce((s, i) => s + i.total, 0);

  return (
    <>
      <div className="p-4 border-b border-border">
        <div className="flex items-center justify-between mb-2">
          <div>
            <h2 className="font-bold text-foreground">
              Comanda #{String(comanda.number).padStart(3, "0")}
              {comanda.table_number && <span className="text-xs font-normal text-muted-foreground ml-2">Mesa {comanda.table_number}</span>}
            </h2>
            {comanda.customer_name && (
              <p className="text-xs text-muted-foreground">{comanda.customer_name}</p>
            )}
          </div>
          <div className="flex items-center gap-2">
            <span className="text-lg font-black text-primary">R$ {comandaTotal.toFixed(2)}</span>
            <button onClick={onClose} className="lg:hidden p-1 rounded-lg hover:bg-muted">
              <X className="w-5 h-5 text-muted-foreground" />
            </button>
          </div>
        </div>
        {/* Tabs */}
        <div className="flex gap-1 bg-muted rounded-lg p-1">
          <button
            onClick={() => setTab("carrinho")}
            className={cn("flex-1 flex items-center justify-center gap-1.5 text-xs font-medium py-1.5 rounded-md transition-colors",
              tab === "carrinho" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground")}
          >
            <ShoppingCart className="w-3.5 h-3.5" /> Carrinho
            {localItems.length > 0 && <span className="bg-primary text-primary-foreground text-xs rounded-full w-4 h-4 flex items-center justify-center">{localItems.length}</span>}
          </button>
          <button
            onClick={() => setTab("historico")}
            className={cn("flex-1 flex items-center justify-center gap-1.5 text-xs font-medium py-1.5 rounded-md transition-colors",
              tab === "historico" ? "bg-card text-foreground shadow-sm" : "text-muted-foreground hover:text-foreground")}
          >
            <History className="w-3.5 h-3.5" /> Histórico
            {pedidos.length > 0 && <span className="bg-muted-foreground text-white text-xs rounded-full w-4 h-4 flex items-center justify-center">{pedidos.length}</span>}
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-auto p-3">
        {tab === "carrinho" && (
          <>
            {/* Já lançados resumo */}
            {(comanda.items || []).length > 0 && (
              <div className="mb-3">
                <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">Já lançados</p>
                {comanda.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between text-sm py-1.5 border-b border-border last:border-0">
                    <span className="text-muted-foreground truncate mr-2">{item.quantity}× {item.product_name}</span>
                    <span className="font-medium shrink-0">R$ {item.total.toFixed(2)}</span>
                  </div>
                ))}
              </div>
            )}

            {localItems.length > 0 && (
              <div>
                <p className="text-xs font-semibold text-primary uppercase tracking-wider mb-2">Novos itens</p>
                {localItems.map((item) => (
                  <CartItem key={item.product_id} item={item} onUpdateQty={onUpdateQty} onRemove={onRemove} />
                ))}
                <div className="flex justify-between text-sm font-semibold mt-2 pt-2 border-t border-border">
                  <span>Subtotal novos</span>
                  <span className="text-primary">R$ {localTotal.toFixed(2)}</span>
                </div>
              </div>
            )}

            {(comanda.items || []).length === 0 && localItems.length === 0 && (
              <div className="flex flex-col items-center justify-center h-32 text-muted-foreground">
                <ClipboardList className="w-8 h-8 opacity-30 mb-2" />
                <p className="text-sm">Nenhum item</p>
              </div>
            )}
          </>
        )}

        {tab === "historico" && (
          <>
            {pedidos.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-32 text-muted-foreground">
                <History className="w-8 h-8 opacity-30 mb-2" />
                <p className="text-sm">Nenhum pedido lançado</p>
              </div>
            ) : (
              <div className="space-y-3">
                {pedidos.map((p) => (
                  <div key={p.id} className="border border-border rounded-xl p-3">
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-bold text-foreground">Pedido #{p.pedido_number}</span>
                      <Badge className={cn("text-xs border", statusConfig[p.status]?.className)}>
                        {statusConfig[p.status]?.label}
                      </Badge>
                    </div>
                    <p className="text-xs text-muted-foreground mb-1">{p.setor}</p>
                    {p.items?.map((item, i) => (
                      <div key={i} className="text-xs flex justify-between">
                        <span>{item.quantity}× {item.product_name}</span>
                        <span>R$ {item.total?.toFixed(2)}</span>
                      </div>
                    ))}
                    <p className="text-xs text-muted-foreground mt-1">
                      {p.created_date && formatDistanceToNow(new Date(p.created_date), { addSuffix: true, locale: ptBR })}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </div>

      <div className="p-4 border-t border-border space-y-2">
        <Button className="w-full gap-2" disabled={localItems.length === 0 || saving} onClick={() => onLancar(false)}>
          <Plus className="w-4 h-4" />
          {saving ? "Salvando..." : "Lançar Itens"}
        </Button>
        <Button variant="outline" className="w-full gap-2" disabled={localItems.length === 0 || saving} onClick={() => onLancar(true)}>
          <Printer className="w-4 h-4" />
          Lançar e Imprimir Via Cozinha
        </Button>
      </div>
    </>
  );
}