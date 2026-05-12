import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Pencil, Trash2, CreditCard, Phone, User } from "lucide-react";

export default function CustomerCard({ customer, onEdit, onDelete }) {
  return (
    <Card className="p-4 hover:shadow-md transition-shadow">
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-4 min-w-0">
          <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
            <User className="w-5 h-5 text-primary" />
          </div>
          <div className="min-w-0">
            <h3 className="font-semibold text-foreground truncate">{customer.full_name}</h3>
            <p className="text-sm text-muted-foreground mt-0.5">CPF: {customer.cpf}</p>

            <div className="flex flex-wrap items-center gap-3 mt-2">
              {customer.phone && (
                <span className="flex items-center gap-1 text-xs text-muted-foreground">
                  <Phone className="w-3 h-3" />
                  {customer.phone}
                </span>
              )}
              {customer.card_number && (
                <Badge variant="outline" className="flex items-center gap-1 text-xs">
                  <CreditCard className="w-3 h-3" />
                  Cartão: {customer.card_number}
                </Badge>
              )}
            </div>
          </div>
        </div>

        <div className="flex gap-1 shrink-0">
          <Button variant="ghost" size="icon" onClick={() => onEdit(customer)}>
            <Pencil className="w-4 h-4" />
          </Button>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => onDelete(customer)}
            className="text-destructive hover:text-destructive"
          >
            <Trash2 className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </Card>
  );
}