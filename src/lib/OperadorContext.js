import { createContext, useContext, useState } from "react";

const OperadorContext = createContext(null);

export function OperadorProvider({ children }) {
  const [operador, setOperador] = useState(() => {
    try {
      const saved = sessionStorage.getItem("operador_logado");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const login = (op) => {
    setOperador(op);
    sessionStorage.setItem("operador_logado", JSON.stringify(op));
  };

  const logout = () => {
    setOperador(null);
    sessionStorage.removeItem("operador_logado");
  };

  const temPermissao = (modulo) => {
    if (!operador) return false;
    if (operador.funcao === "admin") return true;
    return operador.permissoes?.[modulo] === true;
  };

  return (
    <OperadorContext.Provider value={{ operador, login, logout, temPermissao }}>
      {children}
    </OperadorContext.Provider>
  );
}

export const useOperador = () => useContext(OperadorContext);