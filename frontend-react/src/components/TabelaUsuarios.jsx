import { useMemo, useState } from "react";

const TabelaUsuarios = ({ usuarios }) => {
  const [busca, setBusca] = useState("");

  // Pesquisa em tempo real por nome, e-mail ou nível de acesso
  const usuariosFiltrados = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    if (!termo) return usuarios;

    return usuarios.filter((u) => {
      const nomeMatch = u.nome?.toLowerCase().includes(termo);
      const emailMatch = u.email?.toLowerCase().includes(termo);
      const nivelMatch = u.nivel_nome?.toLowerCase().includes(termo);
      return nomeMatch || emailMatch || nivelMatch;
    });
  }, [usuarios, busca]);

  return (
    // Pesquisa
    <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-5">
        <div>
          <h3 className="text-lg font-bold text-slate-800">
            📋 Usuários Cadastrados
          </h3>
          <p>
            Exibindo {usuariosFiltrados.length} de {usuarios.length} usuário(s)
          </p>
        </div>

        <div className="w-full md:w-80">
          <input
            type="text"
            placeholder="🔎 Pesquisar por nome, e-mail ou nível..."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            className="w-full px-4 py-2.5 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-700"
          />
        </div>
      </div>
      // Tabela de Usuários Cadastrados
    </div>
  );
};

export default TabelaUsuarios;
