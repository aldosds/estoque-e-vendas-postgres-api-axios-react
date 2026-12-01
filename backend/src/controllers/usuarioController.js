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
