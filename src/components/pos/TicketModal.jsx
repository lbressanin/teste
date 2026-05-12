import { useState } from "react";
import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { CheckCircle, Printer, FileText } from "lucide-react";
import { motion } from "framer-motion";
import { printKitchenOrder } from "./KitchenPrint";
import NfceModal from "./NfceModal";

export default function TicketModal({ open, onClose, ticketNumber, total, paymentMethod, order }) {
  const [showNfce, setShowNfce] = useState(false);

  const paymentLabels = {
    dinheiro: "Dinheiro",
    credito: "Crédito",
    debito: "Débito",
    pix: "PIX",
  };

  const handlePrintKitchen = () => {
    if (order) printKitchenOrder(order);
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onClose}>
        <DialogContent className="sm:max-w-sm text-center">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ type: "spring", bounce: 0.4 }}
            className="flex flex-col items-center py-4"
          >
            <div className="w-16 h-16 rounded-full bg-green-100 flex items-center justify-center mb-4">
              <CheckCircle className="w-8 h-8 text-green-600" />
            </div>
            <h2 className="text-lg font-bold text-foreground mb-1">Pedido Registrado!</h2>
            <p className="text-muted-foreground text-sm mb-6">Sua senha é:</p>
            <div className="w-32 h-32 rounded-2xl bg-primary flex items-center justify-center mb-6 shadow-lg shadow-primary/30">
              <span className="text-5xl font-black text-primary-foreground">
                {String(ticketNumber).padStart(3, "0")}
              </span>
            </div>
            <div className="space-y-1 text-sm text-muted-foreground mb-6">
              <p>Total: <span className="font-semibold text-foreground">R$ {total?.toFixed(2)}</span></p>
              <p>Pagamento: <span className="font-semibold text-foreground">{paymentLabels[paymentMethod]}</span></p>
            </div>

            <div className="flex flex-col gap-2 w-full">
              <Button
                variant="outline"
                className="w-full gap-2"
                onClick={handlePrintKitchen}
              >
                <Printer className="w-4 h-4" />
                Imprimir Via Cozinha
              </Button>
              <Button
                variant="outline"
                className="w-full gap-2"
                onClick={() => setShowNfce(true)}
              >
                <FileText className="w-4 h-4" />
                Emitir NFC-e
              </Button>
              <Button onClick={onClose} className="w-full">
                Novo Pedido
              </Button>
            </div>
          </motion.div>
        </DialogContent>
      </Dialog>

      {showNfce && order && (
        <NfceModal
          open={showNfce}
          onClose={() => setShowNfce(false)}
          order={order}
        />
      )}
    </>
  );
}