import { useState, useEffect } from "react";
import { Outlet, Link, useLocation } from "react-router-dom";
import { Package, LayoutGrid, ChevronLeft, ChevronRight, Menu, X, Users, ClipboardList, UtensilsCrossed, ChefHat, Settings, LogOut, Star, DollarSign, TrendingUp, BarChart2, Truck, LayoutDashboard, FolderOpen, Barcode } from "lucide-react";
import { cn } from "@/lib/utils";
import { useOperador } from "@/lib/OperadorContext";

const ALL_NAV_ITEMS = [
  { path: "/",              label: "Lançamento",    icon: ClipboardList,   modulo: "lancamento" },
  { path: "/pedidos",       label: "Pedidos",       icon: ChefHat,         modulo: "pedidos" },
  { path: "/comandas",      label: "Comandas",      icon: UtensilsCrossed, modulo: "comandas" },
  { path: "/caixa",         label: "Caixa",         icon: DollarSign,      modulo: "caixa" },
  { path: "/gerencial",     label: "Gerencial",     icon: LayoutDashboard, modulo: "caixa" },
  { path: "/estoque",       label: "Estoque",       icon: BarChart2,       modulo: "produtos" },
  { path: "/relatorios",    label: "Relatórios",    icon: TrendingUp,      modulo: "configuracoes" },
  { path: "divider",        label: "Cadastros",     icon: FolderOpen,      modulo: "clientes", divider: true },
  { path: "/clientes",      label: "Clientes",      icon: Users,           modulo: "clientes" },
  { path: "/produtos",      label: "Produtos",      icon: Package,         modulo: "produtos" },
  { path: "/operadores",    label: "Operadores",    icon: Users,           modulo: "operadores" },
  { path: "/fornecedores",  label: "Fornecedores",  icon: Truck,           modulo: "produtos" },
  { path: "/fidelidade",    label: "Fidelidade",    icon: Star,            modulo: "clientes" },
  { path: "/ncm",           label: "NCM Fiscal",    icon: Barcode,         modulo: "configuracoes" },
  { path: "/configuracoes", label: "Configurações", icon: Settings,        modulo: "configuracoes" },
];

export default function Layout() {
  const location = useLocation();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const { operador, logout, temPermissao } = useOperador();

  useEffect(() => { setMobileOpen(false); }, [location.pathname]);

  const navItems = ALL_NAV_ITEMS.filter((item) => item.divider || temPermissao(item.modulo));

  const handleDoubleClick = (path) => {
    if (path.startsWith("/") && !path.includes("divider")) {
      window.open(window.location.origin + path, "_blank");
    }
  };

  return (
    <div className="flex h-screen bg-background overflow-hidden">
      {mobileOpen && (
        <div className="fixed inset-0 bg-black/40 z-20 lg:hidden" onClick={() => setMobileOpen(false)} />
      )}

      <aside className={cn(
        "fixed lg:relative z-30 h-full border-r border-border bg-card flex flex-col shrink-0 transition-all duration-300",
        collapsed ? "lg:w-[70px] w-[70px]" : "w-[240px]",
        mobileOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
      )}>
        {/* Header */}
        <div className={cn(
          "border-b border-border flex items-center shrink-0 transition-all duration-300",
          collapsed ? "p-3 justify-center" : "p-4 justify-between"
        )}>
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-primary flex items-center justify-center shrink-0">
              <LayoutGrid className="w-4 h-4 text-primary-foreground" />
            </div>
            {!collapsed && (
              <div className="min-w-0">
                <h1 className="font-bold text-foreground text-base leading-tight truncate">ConveniPDV</h1>
                <p className="text-xs text-muted-foreground truncate">{operador?.nome || "Sistema"}</p>
              </div>
            )}
          </div>
          {!collapsed && (
            <button onClick={() => setCollapsed(true)}
              className="hidden lg:flex p-1 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors shrink-0">
              <ChevronLeft className="w-4 h-4" />
            </button>
          )}
          <button onClick={() => setMobileOpen(false)} className="lg:hidden p-1 rounded-lg hover:bg-muted text-muted-foreground">
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Nav */}
        <nav className="flex-1 p-2 space-y-0.5 overflow-y-auto">
          {navItems.map((item) => {
            if (item.divider) {
              return !collapsed ? (
                <div key={item.path} className="pt-3 pb-1 px-2">
                  <p className="text-xs font-semibold text-muted-foreground uppercase tracking-widest flex items-center gap-1">
                    <item.icon className="w-3 h-3" /> {item.label}
                  </p>
                </div>
              ) : <div key={item.path} className="border-t border-border my-1 mx-1" />;
            }
            const { path, label, icon: Icon } = item;
            const isActive = location.pathname === path;
            return (
              <Link
                key={path}
                to={path}
                title={collapsed ? label : undefined}
                onDoubleClick={() => handleDoubleClick(path)}
                className={cn(
                  "flex items-center rounded-xl text-sm font-medium transition-all duration-200",
                  collapsed ? "justify-center p-3" : "gap-3 px-4 py-2.5",
                  isActive
                    ? "bg-primary text-primary-foreground shadow-md shadow-primary/25"
                    : "text-muted-foreground hover:bg-muted hover:text-foreground"
                )}>
                <Icon className="w-5 h-5 shrink-0" />
                {!collapsed && <span>{label}</span>}
              </Link>
            );
          })}
        </nav>

        {/* Footer */}
        <div className={cn(
          "border-t border-border shrink-0 transition-all duration-300",
          collapsed ? "p-2 flex flex-col items-center gap-1" : "p-3"
        )}>
          {collapsed ? (
            <>
              <button onClick={logout}
                className="p-2 rounded-lg hover:bg-destructive/10 text-muted-foreground hover:text-destructive transition-colors"
                title="Sair">
                <LogOut className="w-4 h-4" />
              </button>
              <button onClick={() => setCollapsed(false)}
                className="p-2 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                title="Expandir menu">
                <ChevronRight className="w-4 h-4" />
              </button>
            </>
          ) : (
            <button onClick={logout}
              className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-sm text-muted-foreground hover:bg-destructive/10 hover:text-destructive transition-colors">
              <LogOut className="w-4 h-4" />
              Trocar operador
            </button>
          )}
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <div className="lg:hidden flex items-center gap-3 px-4 py-3 border-b border-border bg-card shrink-0">
          <button onClick={() => setMobileOpen(true)} className="p-2 rounded-lg hover:bg-muted text-muted-foreground">
            <Menu className="w-5 h-5" />
          </button>
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-primary flex items-center justify-center">
              <LayoutGrid className="w-3.5 h-3.5 text-primary-foreground" />
            </div>
            <span className="font-bold text-foreground text-sm">ConveniPDV</span>
          </div>
        </div>
        <main className="flex-1 overflow-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}