import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { motion } from "framer-motion";

const statusConfig = {
  preparando: { label: "Preparando", bg: "bg-amber-100 border-amber-300 text-amber-800" },
  pronto: { label: "PRONTO", bg: "bg-green-100 border-green-300 text-green-800" },
  entregue: { label: "Entregue", bg: "bg-muted border-border text-muted-foreground" },
};

export default function OrderTicket({ order, onUpdateStatus }) {
  const config = statusConfig[order.status] || statusConfig.preparando;

  return (
    <motion.div
      initial={{ scale: 0.9, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      layout
    >
      <Card className={cn("p-6 text-center border-2 transition-all", config.bg)}>
        <span className="text-5xl font-black block mb-2">
          {String(order.ticket_number).padStart(3, "0")}
        </span>
        <span className="text-sm font-bold uppercase tracking-wider block mb-4">
          {config.label}
        </span>
        <div className="text-xs space-y-1 mb-4 opacity-70">
          <p>{order.items?.length || 0} item(ns) • R$ {order.total_amount?.toFixed(2)}</p>
        </div>
        <div className="flex gap-2">
          {order.status === "preparando" && (
            <Button
              size="sm"
              className="flex-1 bg-green-600 hover:bg-green-700 text-white"
              onClick={() => onUpdateStatus(order.id, "pronto")}
            >
              Pronto!
            </Button>
          )}
          {order.status === "pronto" && (
            <Button
              size="sm"
              variant="outline"
              className="flex-1"
              onClick={() => onUpdateStatus(order.id, "entregue")}
            >
              Entregue
            </Button>
          )}
        </div>
      </Card>
    </motion.div>
  );
}