import { Toaster } from "@/components/ui/toaster"
import { QueryClientProvider } from '@tanstack/react-query'
import { queryClientInstance } from '@/lib/query-client'
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import PageNotFound from './lib/PageNotFound';
import { AuthProvider, useAuth } from '@/lib/AuthContext';
import { OperadorProvider, useOperador } from '@/lib/OperadorContext';
import UserNotRegisteredError from '@/components/UserNotRegisteredError';
import Layout from '@/components/Layout';
import POS from '@/pages/POS';
import Products from '@/pages/Products';
import Customers from '@/pages/Customers';
import Lancamento from '@/pages/Lancamento';
import Comandas from '@/pages/Comandas';
import Pedidos from '@/pages/Pedidos';
import Configuracoes from '@/pages/Configuracoes';
import Operadores from '@/pages/Operadores';
import Fidelidade from '@/pages/Fidelidade';
import Caixa from '@/pages/Caixa';
import Estoque from '@/pages/Estoque';
import Relatorios from '@/pages/Relatorios';
import Gerencial from '@/pages/Gerencial';
import Fornecedores from '@/pages/Fornecedores';
import NCMCadastro from '@/pages/NCMCadastro';
import SelecionarOperador from '@/pages/SelecionarOperador';

const AuthenticatedApp = () => {
  const { isLoadingAuth, isLoadingPublicSettings, authError, navigateToLogin } = useAuth();
  const { operador, login } = useOperador();

  if (isLoadingPublicSettings || isLoadingAuth) {
    return (
      <div className="fixed inset-0 flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-slate-200 border-t-slate-800 rounded-full animate-spin"></div>
      </div>
    );
  }

  if (authError) {
    if (authError.type === 'user_not_registered') {
      return <UserNotRegisteredError />;
    } else if (authError.type === 'auth_required') {
      navigateToLogin();
      return null;
    }
  }

  // Tela de seleção de operador (login por PIN)
  if (!operador) {
    return <SelecionarOperador onLogin={login} />;
  }

  return (
    <Routes>
      <Route element={<Layout />}>
        <Route path="/" element={<Lancamento />} />
        <Route path="/pos" element={<POS />} />
        <Route path="/pedidos" element={<Pedidos />} />
        <Route path="/comandas" element={<Comandas />} />
        <Route path="/produtos" element={<Products />} />
        <Route path="/clientes" element={<Customers />} />
        <Route path="/configuracoes" element={<Configuracoes />} />
        <Route path="/operadores" element={<Operadores />} />
        <Route path="/fidelidade" element={<Fidelidade />} />
        <Route path="/caixa" element={<Caixa />} />
        <Route path="/estoque" element={<Estoque />} />
        <Route path="/relatorios" element={<Relatorios />} />
        <Route path="/gerencial" element={<Gerencial />} />
        <Route path="/fornecedores" element={<Fornecedores />} />
        <Route path="/ncm" element={<NCMCadastro />} />
      </Route>
      <Route path="*" element={<PageNotFound />} />
    </Routes>
  );
};

function App() {
  return (
    <AuthProvider>
      <QueryClientProvider client={queryClientInstance}>
        <OperadorProvider>
          <Router>
            <AuthenticatedApp />
          </Router>
        </OperadorProvider>
        <Toaster />
      </QueryClientProvider>
    </AuthProvider>
  )
}

export default App