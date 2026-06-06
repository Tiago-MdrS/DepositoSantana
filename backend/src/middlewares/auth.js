import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "deposito-santana-secret";

function verificarToken(req, res, next) {
  const authHeader = req.headers.authorization;

  if (!authHeader) {
    return res.status(401).json({ erro: "Token não informado" });
  }

  const [, token] = authHeader.split(" ");

  if (!token) {
    return res.status(401).json({ erro: "Token mal formatado" });
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.usuario = decoded;
    next();
  } catch (error) {
    return res.status(401).json({ erro: "Token inválido" });
  }
}

function somenteDono(req, res, next) {
  if (!req.usuario || req.usuario.perfil !== "dono") {
    return res.status(403).json({ erro: "Acesso permitido apenas para o dono" });
  }

  next();
}

export {
  verificarToken,
  somenteDono,
  JWT_SECRET,
};