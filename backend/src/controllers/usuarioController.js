import e from "express";
import db from "../confi/database.js";
import bcrypt from "bcryptjs";

// 🔍 LISTAR USUÁRIOS (Sem expor a coluna 'senha'!)
export const listarUsuarios = async (req, res) => {
  if (req.usuarioLogado.nivel !== "admin") {
    return res
      .status(403)
      .json({ error: "Apenas administradores podem gerenciar usuários!" });
  }

  const sql = `
    SELECT u.id, u.nome, u.email, u.nivel_acesso_id, n.nome AS nivel_nome
    FROM usuarios u
    INNER JOIN niveis_acesso n ON u.nivel_acesso_id = n.id
    ORDER BY u.id ASC
  `;

  try {
    const { rows } = await db.query(sql);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

export const registrarUsuario = async (req, res) => {
  const { nome, email, senha, nivel_acesso_id } = req.body;

  try {
    const salt = await bcrypt.genSalt(10);
    const senhaCriptografada = await bcrypt.hash(senha, salt);

    const sql = `
      INSERT INTO usuarios (nome, email, senha, nivel_acesso_id) 
      VALUES ($1, $2, $3, $4) 
      RETURNING id, nome, email
    `;

    await db.query(sql, [nome, email, senhaCriptografada, nivel_acesso_id]);
    res
      .status(201)
      .json({ mensagem: "Novo usuário registrado com sucesso no DB!" });
  } catch (error) {
    // Código '23505' é o erro padrão do PostgreSQL para violação de chave UNIQUE (e-mail duplicado)
    if (error.code === "23505") {
      return res.status(400).json({ error: "E-mail já cadastrado!" });
    }
    res
      .status(500)
      .json({ error: "Erro ao registrar usuário!", message: error.message });
  }
};

// 📝 EDITAR USUÁRIO (Senha é opcional na edição)
export const editarUsuario = async (req, res) => {
  if (req.usuarioLogado.nivel !== "admin") {
    return res
      .status(403)
      .json({ error: "Apenas administradores podem editar usuários!" });
  }

  const { id } = req.params;
  const { nome, email, senha, nivel_acesso_id } = req.body;

  try {
    let sql;
    let params;

    if (senha && senha.trim().length > 0) {
      if (senha.length < 6) {
        return res
          .status(400)
          .json({ error: "A nova senha deve ter no mínimo 6 caracteres!" });
      }
      const salt = await bcrypt.genSalt(10);
      const senhaCriptografada = await bcrypt.hash(senha, salt);
      sql = `
        UPDATE usuarios
        SET nome = $1, email = $2, senha = $3, nivel_acesso_id = $4
        WHERE id = $5
        RETURNING id, nome, email, nivel_acesso_id
      `;
      params = [
        nome.trim(),
        email.trim().toLowerCase(),
        senhaCriptografada,
        parseInt(nivel_acesso_id),
        id,
      ];
    } else {
      sql = `
        UPDATE usuarios
        SET nome = $1, email = $2, nivel_acesso_id = $3
        WHERE id = $4
        RETURNING id, nome, email, nivel_acesso_id
      `;
      params = [
        nome.trim(),
        email.trim().toLowerCase(),
        parseInt(nivel_acesso_id),
        id,
      ];
    }

    const { rows } = await db.query(sql, params);
    if (rows.length === 0) {
      return res.status(404).json({ error: "Usuário não encontrado!" });
    }

    res.json({ mensagem: "Usuário atualizado com sucesso!", usuario: rows[0] });
  } catch (error) {
    if (error.code === "23505") {
      return res
        .status(400)
        .json({ error: "Este e-mail já está em uso por outro usuário!" });
    }
    res.status(500).json({ error: error.message });
  }
};

// 🗑️ EXCLUIR USUÁRIO (Impede auto-exclusão do admin logado)
export const excluirUsuario = async (req, res) => {
  if (req.usuarioLogado.nivel !== "admin") {
    return res
      .status(403)
      .json({ error: "Apenas administradores podem excluir usuários!" });
  }

  const { id } = req.params;

  if (Number(id) === Number(req.usuarioLogado.id)) {
    return res
      .status(400)
      .json({ error: "Você não pode excluir o seu próprio usuário ativo!" });
  }

  try {
    const { rowCount } = await db.query("DELETE FROM usuarios WHERE id = $1", [
      id,
    ]);
    if (rowCount === 0) {
      return res.status(404).json({ error: "Usuário não encontrado!" });
    }
    res.json({ mensagem: "Usuário removido com sucesso!" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
