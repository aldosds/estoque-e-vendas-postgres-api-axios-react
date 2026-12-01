import db from "../config/database.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { JWT_SECRET } from "../middlewares/authMiddleware.js";

export const loginUsuario = async (req, res) => {
  const { email, senha } = req.body;

  const sqlBuscaUsuario = `
    SELECT u.*, n.nome AS nivel_nome
    FROM usuarios u
    INNER JOIN niveis_acesso n ON u.nivel_acesso_id = n.id
    WHERE u.email = $1
  `;

  try {
    const { rows } = await db.query(sqlBuscaUsuario, [email]);

    if (rows.length === 0) {
      return res.status(400).json({ error: "E-mail ou senha inválidos!" });
    }

    const usuario = rows[0];

    const senhaCorreta = await bcrypt.compare(senha, usuario.senha);
    if (!senhaCorreta) {
      return res.status(400).json({ error: "E-mail ou senha inválidos!" });
    }

    const token = jwt.sign(
      { id: usuario.id, nivel: usuario.nivel_nome, nome: usuario.nome },
      JWT_SECRET,
      { expiresIn: "2h" },
    );

    res.json({
      token,
      nome: usuario.nome,
      nivel: usuario.nivel_nome,
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
