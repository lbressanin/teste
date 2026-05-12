import { cn } from "@/lib/utils";
import { Banknote, CreditCard, Smartphone } from "lucide-react";

const methods = [
  { value: "dinheiro", label: "Dinheiro", icon: Banknote, color: "bg-green-100 text-green-700 border-green-300" },
  { value: "credito", label: "Crédito", icon: CreditCard, color: "bg-blue-100 text-blue-700 border-blue-300" },
  { value: "debito", label: "Débito", icon: CreditCard, color: "bg-purple-100 text-purple-700 border-purple-300" },
  { value: "pix", label: "PIX", icon: Smartphone, color: "bg-teal-100 text-teal-700 border-teal-300" },
];

export default function PaymentSelector({ selected, onSelect }) {
  return (
    <div className="grid grid-cols-2 gap-2">
      {methods.map(({ value, label, icon: Icon, color }) => (
        <button
          key={value}
          type="button"
          onClick={() => onSelect(value)}
          className={cn(
            "flex items-center gap-2 px-3 py-3 rounded-xl border-2 text-sm font-medium transition-all",
            selected === value
              ? color + " shadow-sm"
              : "border-border bg-card text-muted-foreground hover:border-primary/30"
          )}
        >
          <Icon className="w-4 h-4" />
          {label}
        </button>
      ))}
    </div>
  );
}