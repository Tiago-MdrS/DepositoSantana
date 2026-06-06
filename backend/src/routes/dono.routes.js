import express from "express";
import db from "../database.js";
import { verificarToken, somenteDono } from "../middlewares/auth.js";

const router = express.Router();

router.get("/resumo", verificarToken, somenteDono, (req, res) => {
  try {
    const vendasHoje = db.prepare(`
      SELECT 
        COUNT(*) as quantidade_vendas,
        COALESCE(SUM(total), 0) as faturamento
      FROM vendas
      WHERE DATE(data_venda) = DATE('now', 'localtime')
        AND status = 'finalizada'
    `).get();

    const estoqueBaixo = db.prepare(`
      SELECT id, nome, quantidade, estoque_minimo, preco_venda
      FROM produtos
      WHERE ativo = 1
        AND quantidade <= estoque_minimo
      ORDER BY quantidade ASC
      LIMIT 10
    `).all();

    const ultimasVendas = db.prepare(`
      SELECT id, cliente, total, forma_pagamento, data_venda
      FROM vendas
      WHERE status = 'finalizada'
      ORDER BY data_venda DESC
      LIMIT 10
    `).all();

    res.json({
      vendasHoje,
      estoqueBaixo,
      ultimasVendas,
    });
  } catch (error) {
    res.status(500).json({ erro: "Erro ao buscar resumo do dono" });
  }
});
router.get("/produtos", verificarToken, somenteDono, (req, res) => {
  try {
    const produtos = db.prepare(`
      SELECT 
        id,
        nome,
        codigo_barras,
        categoria,
        preco_compra,
        preco_venda,
        quantidade,
        estoque_minimo
      FROM produtos
      WHERE ativo = 1
      ORDER BY nome ASC
    `).all();

    return res.json(produtos);
  } catch (error) {
    return res.status(500).json({ erro: "Erro ao listar produtos" });
  }
});

router.put("/produtos/:id/preco", verificarToken, somenteDono, (req, res) => {
  try {
    const { id } = req.params;
    const { preco_venda } = req.body;

    if (!preco_venda || Number(preco_venda) <= 0) {
      return res.status(400).json({ erro: "Preço inválido" });
    }

    const produto = db.prepare(`
      SELECT id
      FROM produtos
      WHERE id = ? AND ativo = 1
    `).get(id);

    if (!produto) {
      return res.status(404).json({ erro: "Produto não encontrado" });
    }

    db.prepare(`
      UPDATE produtos
      SET preco_venda = ?
      WHERE id = ?
    `).run(Number(preco_venda), id);

    db.prepare(`
      INSERT INTO movimentacoes_estoque
      (produto_id, tipo, quantidade, descricao)
      VALUES (?, ?, ?, ?)
    `).run(
      id,
      "ALTERACAO_PRECO",
      0,
      `Preço alterado pelo Painel do Dono para R$ ${Number(preco_venda).toFixed(2)}`
    );

    return res.json({
      mensagem: "Preço atualizado com sucesso",
      produto_id: Number(id),
      novo_preco: Number(preco_venda),
    });

  } catch (error) {
    console.error(error);
    return res.status(500).json({
      erro: "Erro ao atualizar preço",
    });
  }
});

export default router;