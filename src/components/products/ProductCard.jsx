import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Pencil, Trash2 } from "lucide-react";

const categoryLabels = {
  bebidas: "Bebidas",
  salgados: "Salgados",
  doces: "Doces",
  cigarros: "Cigarros",
  higiene: "Higiene",
  outros: "Outros",
};

const categoryColors = {
  bebidas: "bg-blue-100 text-blue-700 border-blue-200",
  salgados: "bg-orange-100 text-orange-700 border-orange-200",
  doces: "bg-pink-100 text-pink-700 border-pink-200",
  cigarros: "bg-gray-100 text-gray-700 border-gray-200",
  higiene: "bg-teal-100 text-teal-700 border-teal-200",
  outros: "bg-slate-100 text-slate-700 border-slate-200",
};

export default function ProductCard({ product, onEdit, onDelete }) {
  return (
    <Card className="p-4 flex items-center justify-between hover:shadow-md transition-shadow">
      <div className="flex items-center gap-4">
        <div className="w-14 h-14 rounded-xl border border-border overflow-hidden bg-muted flex items-center justify-center shrink-0">
          {product.image_url ? (
            <img src={product.image_url} alt={product.name} className="w-full h-full object-cover" />
          ) : (
            <span className="text-xl font-bold text-muted-foreground">
              {product.name?.[0]?.toUpperCase()}
            </span>
          )}
        </div>
        <div>
          <h3 className="font-semibold text-foreground">{product.name}</h3>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-lg font-bold text-primary">
              R$ {product.price?.toFixed(2)}
            </span>
            <Badge variant="outline" className={categoryColors[product.category]}>
              {categoryLabels[product.category]}
            </Badge>
          </div>
        </div>
      </div>
      <div className="flex gap-2">
        <Button variant="ghost" size="icon" onClick={() => onEdit(product)}>
          <Pencil className="w-4 h-4" />
        </Button>
        <Button variant="ghost" size="icon" onClick={() => onDelete(product)} className="text-destructive hover:text-destructive">
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>
    </Card>
  );
}