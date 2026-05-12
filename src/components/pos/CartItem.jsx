import { Button } from "@/components/ui/button";
import { Minus, Plus, Trash2 } from "lucide-react";

export default function CartItem({ item, onUpdateQty, onRemove }) {
  return (
    <div className="flex items-center justify-between py-3 border-b border-border last:border-0">
      <div className="flex-1 min-w-0">
        <p className="font-medium text-sm text-foreground truncate">{item.product_name}</p>
        <p className="text-xs text-muted-foreground">
          R$ {item.unit_price.toFixed(2)} × {item.quantity}
        </p>
      </div>
      <div className="flex items-center gap-2">
        <span className="font-semibold text-sm w-20 text-right">
          R$ {item.total.toFixed(2)}
        </span>
        <div className="flex items-center gap-1">
          <Button
            variant="outline"
            size="icon"
            className="h-7 w-7"
            onClick={() => onUpdateQty(item.product_id, item.quantity - 1)}
          >
            <Minus className="w-3 h-3" />
          </Button>
          <span className="w-6 text-center text-sm font-medium">{item.quantity}</span>
          <Button
            variant="outline"
            size="icon"
            className="h-7 w-7"
            onClick={() => onUpdateQty(item.product_id, item.quantity + 1)}
          >
            <Plus className="w-3 h-3" />
          </Button>
        </div>
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7 text-destructive hover:text-destructive"
          onClick={() => onRemove(item.product_id)}
        >
          <Trash2 className="w-3 h-3" />
        </Button>
      </div>
    </div>
  );
}