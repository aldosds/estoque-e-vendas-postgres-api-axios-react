import { useState, useEffect, useMemo, useRef, useCallback } from "react";
import api from "../services/api";
import TabelaUsuarios from "../components/TabelaUsuarios";

const CadastroUsuarios = () => {
  // Estados para gerenciar as entradas do novo funcionário
  const [nome, setNome] = useState("");
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [nivelAcessoId, setNivelAcessoId] = useState("2"); // Inicia o select como Operador (ID 2)

  // Estados do formulário
  const [usuarioEditandoId, setUsuarioEditandoId] = useState(null);

  // Estados da lista e pesquisa
  const [usuarios, setUsuarios] = useState([]);
  const [busca, setBusca] = useState("");
  const [carregandoLista, setCarregandoLista] = useState(true);

  // Estados de feedback visual
  const [mensagemSucesso, setMensagemSucesso] = useState("");
  const [mensagemErro, setMensagemErro] = useState("");
  const [enviando, setEnviando] = useState(false);

  const topoFormularioRef = useRef(null);

  const carregarUsuarios = useCallback(async () => {
    setCarregandoLista(true);
    try {
      const { data } = await api.get("/usuarios");
      setUsuarios(data);
    } catch (error) {
      console.error(error);
      setMensagemErro(
        error.response?.data?.error || "Falha ao carregar lista de usuários.",
      );
    } finally {
      setCarregandoLista(false);
    }
  }, []);

  useEffect(() => {
    carregarUsuarios();
  }, [carregarUsuarios]);

  function limparCampos() {
    setNome("");
    setEmail("");
    setSenha("");
    setNivelAcessoId("2");
    setUsuarioEditandoId(null);
  }

  function iniciarEdicao(usuario) {
    setMensagemSucesso("");
    setMensagemErro("");
    setNome(usuario.nome);
    setEmail(usuario.email);
    setSenha(""); // Em branco = mantém a senha atual no back-end
    setNivelAcessoId(usuario.nivel_acesso_id.toString());
    setUsuarioEditandoId(usuario.id);

    // Rola a tela para o topo do formulário
    topoFormularioRef.current?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  }

  async function lidarComSubmit(e) {
    e.preventDefault();
    setMensagemSucesso("");
    setMensagemErro("");
    setEnviando(true);

    // No cadastro novo, senha é obrigatória e >= 6 chars
    if (!usuarioEditandoId && senha.length < 6) {
      setMensagemErro("A senha inicial deve conter no mínimo 6 caracteres!");
      setEnviando(false);
      return;
    }

    // Validação local simples preventiva de tamanho de senha
    if (usuarioEditandoId && senha.length > 0 && senha.length < 6) {
      setMensagemErro("A nova senha deve conter no mínimo 6 caracteres!");
      setEnviando(false);
      return;
    }

    try {
      if (usuarioEditandoId) {
        const payload = {
          nome: nome.trim(),
          email: email.trim(),
          nivel_acesso_id: parseInt(nivelAcessoId, 10), // Converte a string do select para o ID numérico exigido pela FK
        };
        if (senha.trim().length > 0) {
          payload.senha = senha; // Inclui a senha apenas se o usuário digitou uma nova
        }

        const [data] = await api.put(`/usuarios/${usuarioEditandoId}`, payload);
        setMensagemSucesso(data.mensagem || "Usuário atualizado com sucesso!");
      } else {
        const { data } = await api.post("/usuarios/registrar", {
          nome: nome.trim(),
          email: email.trim(),
          senha,
          nivel_acesso_id: parseInt(nivelAcessoId, 10), // Converte a string do select para o ID numérico exigido pela FK
        });

        setMensagemSucesso(
          data.mensagem || "Novo usuário registrado com sucesso!",
        );
      }

      limparCampos();
      await carregarUsuarios(); // Atualiza a lista de usuários após cadastro ou edição
    } catch (error) {
      console.error(error);
      setMensagemErro(
        error.response?.data?.error || "Erro ao salvar dados do usuário.",
      );
    } finally {
      setEnviando(false);
    }
  }

  async function lidarComExclusao(usuario) {
    const confirmou = window.confirm(
      `Tem certeza que deseja excluir o usuário "${usuario.nome}" (${usuario.email})?`,
    );
    if (!confirmou) return;

    setMensagemSucesso("");
    setMensagemErro("");

    try {
      const { data } = await api.delete(`/usuarios/${usuario.id}`);
      setMensagemSucesso(data.mensagem || "Usuário excluído com sucesso!");

      if (usuarioEditandoId === usuario.id) {
        limparCampos();
      }

      await carregarUsuarios(); // Atualiza a lista de usuários após exclusão
    } catch (error) {
      console.error(error);
      setMensagemErro(
        error.response?.data?.error || "Falha ao excluir usuário.",
      );
    }
  }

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
    <div className="flex flex-col gap-6 max-w-5xl mx-auto">
      {/* Formulário de Cadastro / Edição */}
      <div
        ref={topoFormularioRef}
        className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 scroll-mt-6"
      >
        <div className="mb-6">
          <h2 className="text-2xl font-bold text-slate-800">
            {usuarioEditandoId
              ? `📝 Editar Usuário ID #${usuarioEditandoId}`
              : "👥 Cadastro e Gerenciamento de Usuários"}
          </h2>
          <p className="text-sm text-slate-500 mt-1">
            {usuarioEditandoId
              ? "Altere os dados abaixo. Deixe a senha em branco para manter a senha atual."
              : "Cadastre novas credenciais vinculadas à tabela lookup de níveis de acesso."}
          </p>
        </div>

        {/* Alertas de Feedback usando Tailwind */}
        {mensagemSucesso && (
          <div className="bg-emerald-50 border border-emerald-400 text-emerald-800 px-4 py-3 rounded-lg mb-4 text-sm font-semibold text-center">
            ✅ {mensagemSucesso}
          </div>
        )}

        {mensagemErro && (
          <div className="bg-rose-50 border border-rose-400 text-rose-800 px-4 py-3 rounded-lg mb-4 text-sm font-semibold text-center animate-pulse">
            ⚠️ {mensagemErro}
          </div>
        )}

        <form
          onSubmit={lidarComSubmit}
          className="grid grid-cols-1 md:grid-cols-2 gap-5"
        >
          {/* Campo: Nome */}
          <div className="flex flex-col gap-1">
            <label
              htmlFor="nome-func"
              className="text-xs font-bold text-slate-500 uppercase"
            >
              Nome Completo
            </label>
            <input
              type="text"
              id="nome-func"
              required
              placeholder="Ex: Carlos Alberto Souza"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              className="p-3 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-700"
            />
          </div>

          {/* Campo: E-mail */}
          <div className="flex flex-col gap-1">
            <label
              htmlFor="email-func"
              className="text-xs font-bold text-slate-500 uppercase"
            >
              E-mail de Acesso Corporativo
            </label>
            <input
              type="email"
              id="email-func"
              required
              placeholder="nome@empresa.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="p-3 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-700"
            />
          </div>

          {/* Campo: Senha */}
          <div className="flex flex-col gap-1">
            <label
              htmlFor="senha-func"
              className="text-xs font-bold text-slate-500 uppercase"
            >
              {usuarioEditandoId ? "Nova Senha (Opcional)" : "Senha Inicial"}
            </label>
            <input
              type="password"
              id="senha-func"
              required={!usuarioEditandoId} // Obrigatório apenas no cadastro
              disabled={usuarioEditandoId}
              placeholder={
                usuarioEditandoId
                  ? "Deixe em branco para não alterar"
                  : "Mínimo 6 caracteres"
              }
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              className="p-3 border border-slate-200 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-700"
            />
          </div>

          {/* Campo: Nível de Acesso (Lookup Select) */}
          <div className="flex flex-col gap-1">
            <label
              htmlFor="nivel-func"
              className="text-xs font-bold text-slate-500 uppercase"
            >
              Nível de Permissão
            </label>
            <select
              id="nivel-func"
              value={nivelAcessoId}
              onChange={(e) => setNivelAcessoId(e.target.value)}
              className="p-3 border border-slate-200 rounded-lg text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500 text-slate-700 font-medium"
            >
              <option value="1">Administrador (Acesso Total)</option>
              <option value="2">Operador (Apenas Vendas)</option>
            </select>
          </div>

          {/* Botão Submeter */}
          <div className="md:col-span-2 flex flex-wrap justify-end gap-3 mt-2">
            <button
              type="button"
              onClick={limparCampos}
              disabled={enviando}
              className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-sm px-5 py-3 rounded-lg border border-slate-300 transition disabled:opacity-50"
            >
              🧹 Limpar Campos
            </button>

            <button
              type="submit"
              disabled={enviando}
              className="bg-blue-600 hover:bg-blue-700 text-white font-bold text-sm px-6 py-3 rounded-lg shadow-sm transition disabled:bg-slate-300 disabled:cursor-not-allowed"
            >
              {enviando
                ? "Salvando..."
                : usuarioEditandoId
                  ? "Salvar Alterações"
                  : "Cadastrar Funcionário"}
            </button>
          </div>
        </form>
      </div>

      {/* Tabela de Usuários */}
      <TabelaUsuarios />
    </div>
  );
};

export default CadastroUsuarios;
