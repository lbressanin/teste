import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { base44 } from "@/api/base44Client";
import { useQuery } from "@tanstack/react-query";
import { ImagePlus, Loader2, X, Plus } from "lucide-react";

export default function ProductForm({ open, onClose, product, onSaved }) {
  const [form, setForm] = useState(product || { name: "", price: "", category: "", setor: "", active: true, image_url: "", custo_medio: "", markup: "", estoque_atual: "", estoque_minimo: "", ncm: "", cst: "", cfop: "5102", cbs: "", ibs: "", pis_cst: "07", cofins_cst: "07", unidade: "UN" });
  const [activeTab, setActiveTab] = useState("geral");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [newCategory, setNewCategory] = useState("");
  const [showNewCategory, setShowNewCategory] = useState(false);
  const [customCategories, setCustomCategories] = useState([]);

  const { data: products = [] } = useQuery({
    queryKey: ["products"],
    queryFn: () => base44.entities.Product.list("-created_date"),
  });

  const { data: setores = [] } = useQuery({
    queryKey: ["setores"],
    queryFn: () => base44.entities.Setor.filter({ active: true }),
  });

  // Todas as categorias existentes nos produtos + custom
  const existingCategories = Array.from(new Set(products.map((p) => p.category).filter(Boolean)));
  const allCategories = Array.from(new Set([...existingCategories, ...customCategories]));

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const { file_url } = await base44.integrations.Core.UploadFile({ file });
    setForm((prev) => ({ ...prev, image_url: file_url }));
    setUploading(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.category) { alert("Selecione ou crie uma categoria."); return; }
    setSaving(true);
    const data = {
      name: form.name,
      price: parseFloat(form.price),
      category: form.category,
      setor: form.setor || "",
      active: form.active !== false,
      image_url: form.image_url || "",
      custo_medio: parseFloat(form.custo_medio) || 0,
      markup: parseFloat(form.markup) || 0,
      estoque_atual: parseFloat(form.estoque_atual) || 0,
      estoque_minimo: parseFloat(form.estoque_minimo) || 0,
      ncm: form.ncm || "", cst: form.cst || "", cfop: form.cfop || "",
      cbs: parseFloat(form.cbs) || 0, ibs: parseFloat(form.ibs) || 0,
      pis_cst: form.pis_cst || "", cofins_cst: form.cofins_cst || "",
      unidade: form.unidade || "UN",
    };
    if (product?.id) {
      await base44.entities.Product.update(product.id, data);
    } else {
      await base44.entities.Product.create(data);
    }
    setSaving(false);
    onSaved();
    onClose();
  };

  const addCustomCategory = () => {
    if (!newCategory.trim()) return;
    setCustomCategories((prev) => [...prev, newCategory.trim()]);
    setForm((prev) => ({ ...prev, category: newCategory.trim() }));
    setNewCategory("");
    setShowNewCategory(false);
  };

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>{product?.id ? "Editar Produto" : "Novo Produto"}</DialogTitle>
        </DialogHeader>

        {/* Tabs */}
        <div className="flex gap-1 bg-muted rounded-lg p-1">
          {[["geral","Geral"],["preco","Preço/Custo"],["fiscal","Fiscal"]].map(([id,label]) => (
            <button key={id} type="button" onClick={() => setActiveTab(id)}
              className={`flex-1 py-1.5 rounded-md text-sm font-medium transition-colors ${activeTab === id ? "bg-card text-foreground shadow-sm" : "text-muted-foreground"}`}>
              {label}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {activeTab === "geral" && (<>
          {/* Foto */}
          <div className="space-y-2">
            <Label>Foto do Produto</Label>
            <div className="flex items-center gap-3">
              <div className="w-20 h-20 rounded-xl border-2 border-dashed border-border overflow-hidden bg-muted flex items-center justify-center shrink-0">
                {form.image_url ? (
                  <img src={form.image_url} alt="produto" className="w-full h-full object-cover" />
                ) : uploading ? (
                  <Loader2 className="w-5 h-5 animate-spin text-muted-foreground" />
                ) : (
                  <ImagePlus className="w-6 h-6 text-muted-foreground" />
                )}
              </div>
              <div className="flex flex-col gap-2">
                <label className="cursor-pointer">
                  <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
                  <span className="inline-flex items-center gap-2 px-3 py-2 rounded-lg border border-border text-sm font-medium hover:bg-muted transition-colors">
                    <ImagePlus className="w-4 h-4" />
                    {form.image_url ? "Trocar foto" : "Adicionar foto"}
                  </span>
                </label>
                {form.image_url && (
                  <button type="button" onClick={() => setForm((prev) => ({ ...prev, image_url: "" }))}
                    className="inline-flex items-center gap-1 text-xs text-destructive hover:underline">
                    <X className="w-3 h-3" /> Remover foto
                  </button>
                )}
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Nome *</Label>
            <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} placeholder="Ex: Coca-Cola 350ml" required />
          </div>

          <div className="space-y-2">
            <Label>Preço (R$) *</Label>
            <Input type="number" step="0.01" min="0" value={form.price}
              onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="0.00" required />
          </div>

          {/* Categoria com botão de criar nova */}
          <div className="space-y-2">
            <Label>Categoria *</Label>
            <div className="flex gap-2">
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className="flex-1 h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                required
              >
                <option value="">Selecionar categoria...</option>
                {allCategories.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
              <Button type="button" variant="outline" size="icon" onClick={() => setShowNewCategory(!showNewCategory)} title="Nova categoria">
                <Plus className="w-4 h-4" />
              </Button>
            </div>
            {showNewCategory && (
              <div className="flex gap-2">
                <Input placeholder="Nome da categoria" value={newCategory} onChange={(e) => setNewCategory(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addCustomCategory())} autoFocus />
                <Button type="button" size="sm" onClick={addCustomCategory} disabled={!newCategory.trim()}>Criar</Button>
              </div>
            )}
          </div>

          {/* Setor destino */}
          <div className="space-y-2">
            <Label>Setor destino</Label>
            <select
              value={form.setor || ""}
              onChange={(e) => setForm({ ...form, setor: e.target.value })}
              className="w-full h-9 rounded-md border border-input bg-transparent px-3 py-1 text-sm shadow-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
            >
              <option value="">Sem setor definido</option>
              {setores.map((s) => (
                <option key={s.id} value={s.name}>{s.name}</option>
              ))}
            </select>
            {setores.length === 0 && (
              <p className="text-xs text-muted-foreground">Cadastre setores em Configurações para vincular.</p>
            )}
          </div>
          </>)}

          {/* Aba Preço/Custo */}
          {activeTab === "preco" && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label>Custo Médio (R$)</Label>
                  <Input type="number" step="0.01" min="0" placeholder="0,00"
                    value={form.custo_medio || ""}
                    onChange={(e) => {
                      const custo = parseFloat(e.target.value) || 0;
                      const markup = parseFloat(form.markup) || 0;
                      const novoPreco = markup > 0 ? custo * (1 + markup / 100) : parseFloat(form.price) || 0;
                      setForm({ ...form, custo_medio: e.target.value, price: markup > 0 ? novoPreco.toFixed(2) : form.price });
                    }} />
                </div>
                <div className="space-y-2">
                  <Label>Markup (%)</Label>
                  <Input type="number" step="0.1" min="0" placeholder="Ex: 50"
                    value={form.markup || ""}
                    onChange={(e) => {
                      const markup = parseFloat(e.target.value) || 0;
                      const custo = parseFloat(form.custo_medio) || 0;
                      const novoPreco = custo > 0 && markup > 0 ? custo * (1 + markup / 100) : parseFloat(form.price) || 0;
                      setForm({ ...form, markup: e.target.value, price: custo > 0 && markup > 0 ? novoPreco.toFixed(2) : form.price });
                    }} />
                </div>
              </div>
              {(parseFloat(form.custo_medio) > 0 && parseFloat(form.price) > 0) && (
                <div className="rounded-xl bg-muted p-3 text-sm space-y-1">
                  <div className="flex justify-between"><span className="text-muted-foreground">Custo</span><span>R$ {parseFloat(form.custo_medio).toFixed(2)}</span></div>
                  <div className="flex justify-between"><span className="text-muted-foreground">Preço de Venda</span><span className="font-bold text-green-400">R$ {parseFloat(form.price).toFixed(2)}</span></div>
                  <div className="flex justify-between border-t border-border pt-1 mt-1">
                    <span className="text-muted-foreground">Margem</span>
                    <span className="font-bold text-primary">
                      {(((parseFloat(form.price) - parseFloat(form.custo_medio)) / parseFloat(form.price)) * 100).toFixed(1)}%
                    </span>
                  </div>
                </div>
              )}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label>Estoque Atual</Label>
                  <Input type="number" step="0.001" min="0" placeholder="0"
                    value={form.estoque_atual || ""}
                    onChange={(e) => setForm({ ...form, estoque_atual: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Estoque Mínimo</Label>
                  <Input type="number" step="0.001" min="0" placeholder="0"
                    value={form.estoque_minimo || ""}
                    onChange={(e) => setForm({ ...form, estoque_minimo: e.target.value })} />
                </div>
              </div>
            </div>
          )}

          {/* Campos Fiscais */}
          {activeTab === "fiscal" && (
            <div className="space-y-3 pt-1 border-t border-border">
              <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider pt-1">Dados Fiscais</p>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label className="text-xs">NCM</Label>
                  <Input placeholder="00000000" value={form.ncm || ""} onChange={(e) => setForm({ ...form, ncm: e.target.value.replace(/\D/g,"").slice(0,8) })} />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">CST / CSOSN</Label>
                  <Input placeholder="000" value={form.cst || ""} onChange={(e) => setForm({ ...form, cst: e.target.value.slice(0,3) })} />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">CFOP</Label>
                  <Input placeholder="5102" value={form.cfop || ""} onChange={(e) => setForm({ ...form, cfop: e.target.value.replace(/\D/g,"").slice(0,4) })} />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Unidade</Label>
                  <Input placeholder="UN" value={form.unidade || ""} onChange={(e) => setForm({ ...form, unidade: e.target.value.toUpperCase().slice(0,3) })} />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">CBS (%)</Label>
                  <Input type="number" step="0.01" placeholder="0.00" value={form.cbs || ""} onChange={(e) => setForm({ ...form, cbs: e.target.value })} />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">IBS (%)</Label>
                  <Input type="number" step="0.01" placeholder="0.00" value={form.ibs || ""} onChange={(e) => setForm({ ...form, ibs: e.target.value })} />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">CST PIS</Label>
                  <Input placeholder="07" value={form.pis_cst || ""} onChange={(e) => setForm({ ...form, pis_cst: e.target.value.slice(0,2) })} />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">CST COFINS</Label>
                  <Input placeholder="07" value={form.cofins_cst || ""} onChange={(e) => setForm({ ...form, cofins_cst: e.target.value.slice(0,2) })} />
                </div>
              </div>
            </div>
          )}

          <div className="flex gap-3 pt-2">
            <Button type="button" variant="outline" onClick={onClose} className="flex-1">Cancelar</Button>
            <Button type="submit" disabled={saving || uploading} className="flex-1">
              {saving ? "Salvando..." : "Salvar"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}