import { useState } from "react";
import { base44 } from "@/api/base44Client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ClipboardList, ChevronRight, User, UserPlus, Loader2 } from "lucide-react";
import { useOperador } from "@/lib/OperadorContext";
import { logMovimentacao } from "@/lib/movimentacaoLog";

export default function AbrirComandaForm({ onComandaAberta }) {
  const { operador } = useOperador();
  const [step, setStep] = useState("comanda"); // comanda | cpf | cadastro
  const [comandaNum, setComanadaNum] = useState("");
  const [mesaNum, setMesaNum] = useState("");
  const [cpf, setCpf] = useState("");
  const [cpfLoading, setCpfLoading] = useState(false);
  const [customer, setCustomer] = useState(null);
  const [novoCliente, setNovoCliente] = useState({ full_name: "", phone: "" });
  const [savingCliente, setSavingCliente] = useState(false);

  const formatCpf = (v) => v.replace(/\D/g, "").replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4").slice(0, 14);

  const handleComanadaNext = async () => {
    if (!comandaNum) return;
    // Se comanda já existe e está aberta, pula direto sem pedir CPF
    const num = parseInt(comandaNum);
    const existing = await base44.entities.Comanda.filter({ number: num, status: "aberta" });
    if (existing.length > 0) {
      onComandaAberta(existing[0]);
    } else {
      setStep("cpf");
    }
  };

  const buscarCpf = async () => {
    const cpfClean = cpf.replace(/\D/g, "");
    if (cpfClean.length < 11) return;
    setCpfLoading(true);
    const list = await base44.entities.Customer.filter({ cpf: cpf });
    setCpfLoading(false);
    if (list.length > 0) {
      setCustomer(list[0]);
      await finalizarAbertura(list[0]);
    } else {
      setStep("cadastro");
      setNovoCliente({ full_name: "", phone: "" });
    }
  };

  const cadastrarEAbrir = async () => {
    if (!novoCliente.full_name) return;
    setSavingCliente(true);
    const criado = await base44.entities.Customer.create({ full_name: novoCliente.full_name, phone: novoCliente.phone, cpf });
    await finalizarAbertura(criado);
    setSavingCliente(false);
  };

  const finalizarAbertura = async (cust) => {
    const num = parseInt(comandaNum);
    const existing = await base44.entities.Comanda.filter({ number: num, status: "aberta" });
    let comanda;
    if (existing.length > 0) {
      comanda = existing[0];
      // atualiza cliente se não tiver
      if (!comanda.customer_id) {
        comanda = await base44.entities.Comanda.update(comanda.id, {
          customer_id: cust.id, customer_name: cust.full_name, customer_cpf: cpf,
          table_number: mesaNum ? parseInt(mesaNum) : comanda.table_number,
        });
      }
    } else {
      comanda = await base44.entities.Comanda.create({
        number: num,
        table_number: mesaNum ? parseInt(mesaNum) : undefined,
        customer_id: cust.id,
        customer_name: cust.full_name,
        customer_cpf: cpf,
        items: [], pedidos: [], total_amount: 0, status: "aberta",
        operador_abertura: operador?.nome || "",
      });
      await logMovimentacao({
        tipo: "abertura_comanda",
        descricao: `Comanda #${String(num).padStart(3,"0")} aberta para ${cust.full_name}`,
        referencia_id: comanda.id,
        referencia_tipo: "Comanda",
        operador,
      });
    }
    onComandaAberta(comanda);
  };

  const pularCliente = async () => {
    const num = parseInt(comandaNum);
    const existing = await base44.entities.Comanda.filter({ number: num, status: "aberta" });
    let comanda;
    if (existing.length > 0) {
      comanda = existing[0];
    } else {
      comanda = await base44.entities.Comanda.create({
        number: num,
        table_number: mesaNum ? parseInt(mesaNum) : undefined,
        items: [], pedidos: [], total_amount: 0, status: "aberta",
        operador_abertura: operador?.nome || "",
      });
      await logMovimentacao({
        tipo: "abertura_comanda",
        descricao: `Comanda #${String(num).padStart(3,"0")} aberta sem cliente`,
        referencia_id: comanda.id,
        referencia_tipo: "Comanda",
        operador,
      });
    }
    onComandaAberta(comanda);
  };

  return (
    <div className="flex items-center justify-center h-full p-6">
      <div className="w-full max-w-sm">
        <div className="flex items-center gap-3 mb-8">
          <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
            <ClipboardList className="w-5 h-5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="text-xl font-bold text-foreground">Lançamento</h1>
            <p className="text-sm text-muted-foreground">
              {step === "comanda" && "Informe a comanda e mesa"}
              {step === "cpf" && "Vincular cliente (opcional)"}
              {step === "cadastro" && "Cadastro rápido"}
            </p>
          </div>
        </div>

        {step === "comanda" && (
          <div className="space-y-3">
            <div>
              <Label className="text-xs text-muted-foreground mb-1 block">Nº da Comanda *</Label>
              <Input
                type="number" placeholder="Ex: 001"
                value={comandaNum} onChange={(e) => setComanadaNum(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleComanadaNext()}
                className="text-center text-3xl font-black h-16" autoFocus
              />
            </div>
            <div>
              <Label className="text-xs text-muted-foreground mb-1 block">Nº da Mesa (opcional)</Label>
              <Input
                type="number" placeholder="Ex: 5"
                value={mesaNum} onChange={(e) => setMesaNum(e.target.value)}
                onKeyDown={(e) => e.key === "Enter" && handleComanadaNext()}
                className="text-center text-xl font-bold h-12"
              />
            </div>
            <Button className="w-full h-12 text-base" onClick={handleComanadaNext} disabled={!comandaNum}>
              Próximo <ChevronRight className="w-4 h-4 ml-1" />
            </Button>
          </div>
        )}

        {step === "cpf" && (
          <div className="space-y-3">
            <div>
              <Label className="text-xs text-muted-foreground mb-1 block">CPF do Cliente</Label>
              <Input
                placeholder="000.000.000-00"
                value={cpf}
                onChange={(e) => setCpf(formatCpf(e.target.value))}
                onKeyDown={(e) => e.key === "Enter" && buscarCpf()}
                className="text-center text-xl font-bold h-12" autoFocus
              />
            </div>
            <Button className="w-full gap-2" onClick={buscarCpf} disabled={cpf.replace(/\D/g,"").length < 11 || cpfLoading}>
              {cpfLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <User className="w-4 h-4" />}
              Buscar Cliente
            </Button>
            <button onClick={pularCliente} className="w-full text-sm text-muted-foreground underline underline-offset-2 hover:text-foreground">
              Pular — abrir sem cliente
            </button>
          </div>
        )}

        {step === "cadastro" && (
          <div className="space-y-3">
            <p className="text-sm text-amber-600 bg-amber-50 border border-amber-200 rounded-lg px-3 py-2">
              CPF não encontrado. Preencha para cadastrar.
            </p>
            <div>
              <Label className="text-xs mb-1 block">Nome Completo *</Label>
              <Input
                placeholder="Nome do cliente"
                value={novoCliente.full_name}
                onChange={(e) => setNovoCliente({ ...novoCliente, full_name: e.target.value })}
                autoFocus
              />
            </div>
            <div>
              <Label className="text-xs mb-1 block">Telefone</Label>
              <Input
                placeholder="(00) 00000-0000"
                value={novoCliente.phone}
                onChange={(e) => setNovoCliente({ ...novoCliente, phone: e.target.value })}
              />
            </div>
            <Button className="w-full gap-2" onClick={cadastrarEAbrir} disabled={!novoCliente.full_name || savingCliente}>
              {savingCliente ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserPlus className="w-4 h-4" />}
              Cadastrar e Abrir Comanda
            </Button>
            <button onClick={pularCliente} className="w-full text-sm text-muted-foreground underline underline-offset-2 hover:text-foreground">
              Abrir sem vincular cliente
            </button>
          </div>
        )}
      </div>
    </div>
  );
}