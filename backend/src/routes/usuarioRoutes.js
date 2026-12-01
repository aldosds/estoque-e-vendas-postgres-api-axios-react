import express from "express";
import { verificarToken } from "../middlewares/authMiddleware.js";
import {
  listarUsuarios,
  registrarUsuario,
  editarUsuario,
  excluirUsuario,
} from "../controllers/usuarioController.js";

const router = express.Router();

router.get("/", verificarToken, listarUsuarios);
router.post("/registrar", verificarToken, registrarUsuario);
router.put("/:id", verificarToken, editarUsuario);
router.delete("/:id", verificarToken, excluirUsuario);

export default router;
