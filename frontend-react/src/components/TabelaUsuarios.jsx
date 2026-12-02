import { useMemo, useState } from "react";

const TabelaUsuarios = ({
  usuarios,
  carregandoLista,
  iniciarEdicao,
  lidarComExclusao,
}) => {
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
          <p className="text-xs text-slate-500">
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

      <div className="overflow-x-auto">
        <table className="w-full text-left border-collapse min-w-[600px]">
          <thead>
            <tr className="border-b border-slate-200 text-xs font-bold uppercase text-slate-500 bg-slate-50">
              <th className="p-3">ID</th>
              <th className="p-3">Nome</th>
              <th className="p-3">E-mail</th>
              <th className="p-3">Nível</th>
              <th className="p-3 text-center">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-sm text-slate-700">
            {carregandoLista ? (
              <tr>
                <td colSpan="5" className="p-6 text-center text-slate-400">
                  Carregando usuários...
                </td>
              </tr>
            ) : usuariosFiltrados.length === 0 ? (
              <tr>
                <td colSpan="5" className="p-6 text-center text-slate-400">
                  Nenhum usuário encontrado para o filtro informado.
                </td>
              </tr>
            ) : (
              usuariosFiltrados.map((usuario) => (
                <tr key={usuario.id} className="hover:bg-slate-50 transition">
                  <td className="p-3 font-mono text-xs text-slate-500">
                    #{usuario.id}
                  </td>
                  <td className="p-3 font-semibold text-slate-800">
                    {usuario.nome}
                  </td>
                  <td className="p-3">{usuario.email}</td>
                  <td className="p-3">
                    <span
                      className={`inline-block px-2.5 py-1 rounded-full text-xs font-bold ${
                        usuario.nivel_nome === "admin"
                          ? "bg-amber-100 text-amber-800"
                          : "bg-slate-200 text-slate-700"
                      }`}
                    >
                      {usuario.nivel_nome}
                    </span>
                  </td>
                  <td className="p-3 text-right space-x-2 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => iniciarEdicao(usuario)}
                      className="px-3 py-1.5 text-xs font-bold bg-amber-500 hover:bg-amber-600 text-white rounded-lg transition cursor-pointer"
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      onClick={() => lidarComExclusao(usuario)}
                      className="px-3 py-1.5 text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white rounded-lg transition cursor-pointer"
                    >
                      Excluir
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default TabelaUsuarios;
