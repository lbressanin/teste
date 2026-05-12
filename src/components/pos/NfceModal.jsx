import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { FileText, Loader2, CheckCircle2, AlertCircle, Settings } from "lucide-react";
import { useACBrMonitor } from "@/lib/acbrMonitor";

export default function NfceModal({ open, onClose, order }) {
  const [cpf, setCpf] = useState("");
  const [status, setStatus] = useState("idle"); // idle | sending | success | error
  const [errorMsg, setErrorMsg] = useState("");
  const [chaveAcesso, setChaveAcesso] = useState("");
  const [showConfig, setShowConfig] = useState(false);
  const [host, setHost] = useState(() => localStorage.getItem("acbr_host") || "localhost");
  const [port, setPort] = useState(() => localStorage.getItem("acbr_port") || "9000");

  const { emitirNfce } = useACBrMonitor(host, port);

  const saveConfig = () => {
    localStorage.setItem("acbr_host", host);
    localStorage.setItem("acbr_port", port);
    setShowConfig(false);
  };

  const handleEmit = async () => {
    setStatus("sending");
    setErrorMsg("");
    const result = await emitirNfce(order, cpf);
    if (result.success) {
      setChaveAcesso(result.chaveAcesso || "");
      setStatus("success");
    } else {
      setErrorMsg(result.error || "Erro ao emitir NFC-e");
      setStatus("error");
    }
  };

  const handleClose = () => {
    setStatus("idle");
    setErrorMsg("");
    setChaveAcesso("");
    setCpf("");
    onClose();
  };

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <FileText className="w-5 h-5 text-primary" />
            Emitir NFC-e
          </DialogTitle>
        </DialogHeader>

        {/* Config ACBrMonitor */}
        {showConfig ? (
          <div className="space-y-3">
            <p className="text-sm text-muted-foreground">
              Configure o endereço do servidor ACBrMonitor rodando na máquina local.
            </p>
            <div className="space-y-2">
              <Label>Host</Label>
              <Input value={host} onChange={(e) => setHost(e.target.value)} placeholder="localhost" />
            </div>
            <div className="space-y-2">
              <Label>Porta</Label>
              <Input value={port} onChange={(e) => setPort(e.target.value)} placeholder="9000" />
            </div>
            <div className="flex gap-2">
              <Button variant="outline" className="flex-1" onClick={() => setShowConfig(false)}>Cancelar</Button>
              <Button className="flex-1" onClick={saveConfig}>Salvar</Button>
            </div>
          </div>
        ) : status === "idle" || status === "error" ? (
          <div className="space-y-4">
            <div className="p-3 rounded-lg bg-muted text-sm space-y-1">
              <p className="font-medium">Resumo do Pedido #{String(order?.ticket_number).padStart(3, "0")}</p>
              {order?.items?.map((item, i) => (
                <p key={i} className="text-muted-foreground">{item.quantity}x {item.product_name}</p>
              ))}
              <p className="font-bold text-foreground pt-1">Total: R$ {order?.total_amount?.toFixed(2)}</p>
            </div>

            <div className="space-y-2">
              <Label>CPF do Consumidor (opcional)</Label>
              <Input
                value={cpf}
                onChange={(e) => setCpf(e.target.value)}
                placeholder="000.000.000-00"
                maxLength={14}
              />
            </div>

            {status === "error" && (
              <div className="flex items-start gap-2 p-3 rounded-lg bg-destructive/10 text-destructive text-sm">
                <AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <div className="flex items-center justify-between pt-1">
              <button
                onClick={() => setShowConfig(true)}
                className="flex items-center gap-1 text-xs text-muted-foreground hover:text-foreground"
              >
                <Settings className="w-3 h-3" />
                ACBrMonitor: {host}:{port}
              </button>
              <div className="flex gap-2">
                <Button variant="outline" onClick={handleClose}>Cancelar</Button>
                <Button onClick={handleEmit}>Emitir NFC-e</Button>
              </div>
            </div>
          </div>
        ) : status === "sending" ? (
          <div className="flex flex-col items-center py-8 gap-3 text-muted-foreground">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
            <p className="text-sm">Comunicando com ACBrMonitor...</p>
          </div>
        ) : (
          <div className="flex flex-col items-center py-6 gap-4">
            <div className="w-14 h-14 rounded-full bg-green-100 flex items-center justify-center">
              <CheckCircle2 className="w-7 h-7 text-green-600" />
            </div>
            <div className="text-center">
              <p className="font-bold text-foreground">NFC-e Emitida com Sucesso!</p>
              {chaveAcesso && (
                <p className="text-xs text-muted-foreground mt-2 break-all font-mono">{chaveAcesso}</p>
              )}
            </div>
            <Button onClick={handleClose} className="w-full">Fechar</Button>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}