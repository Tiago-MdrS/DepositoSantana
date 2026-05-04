import express from "express";
import db from "../database.js";

const router = express.Router();

router.get("/", (req, res) => {
  try {
    const produtos = db
      .prepare(`
        SELECT * FROM produtos 
        WHERE ativo = 1 
        ORDER BY nome
      `)
      .all();

    res.json(produtos);
  } catch (error) {
    res.status(500).json({ erro: error.message });
  }
});

router.get("/buscar", (req, res) => {
  try {
    const { q = "" } = req.query;
    const busca = `%${q}%`;

    const produtos = db
      .prepare(`
        SELECT * FROM produtos
        WHERE ativo = 1
        AND (
          nome LIKE ?
          OR codigo_barras LIKE ?
          OR categoria LIKE ?
          OR subcategoria LIKE ?
          OR marca LIKE ?
          OR fornecedor LIKE ?
        )
        ORDER BY nome
      `)
      .all(busca, busca, busca, busca, busca, busca);

    res.json(produtos);
  } catch (error) {
    res.status(500).json({ erro: error.message });
  }
});

router.post("/", (req, res) => {
  try {
    const {
      nome,
      name,
      codigo_barras,
      barcode,
      categoria,
      category,
      subcategoria,
      subcategory,
      marca,
      brand,
      preco_compra,
      purchasePrice,
      cost,
      preco_venda,
      salePrice,
      price,
      quantidade,
      quantity,
      estoque_minimo,
      minQuantity,
      minStock,
      fornecedor,
      supplier,
      unidade,
      unit,
      localizacao,
      location,
      observacoes,
      notes,
    } = req.body;

    const produto = {
      nome: nome || name,
      codigo_barras: String(codigo_barras || barcode || "").trim() || null,
      categoria: categoria || category || "outros",
      subcategoria: subcategoria || subcategory || "",
      marca: marca || brand || "",
      preco_compra: Number(preco_compra ?? purchasePrice ?? cost ?? 0),
      preco_venda: Number(preco_venda ?? salePrice ?? price ?? 0),
      quantidade: Number(quantidade ?? quantity ?? 0),
      estoque_minimo: Number(estoque_minimo ?? minQuantity ?? minStock ?? 5),
      fornecedor: fornecedor || supplier || "",
      unidade: unidade || unit || "UN",
      localizacao: localizacao || location || "",
      observacoes: observacoes || notes || "",
    };

    if (!produto.nome) {
      return res.status(400).json({ erro: "Nome do produto é obrigatório." });
    }

    if (produto.preco_venda <= 0) {
      return res.status(400).json({ erro: "Preço de venda inválido." });
    }

    const result = db
      .prepare(`
        INSERT INTO produtos 
        (
          nome,
          codigo_barras,
          categoria,
          subcategoria,
          marca,
          preco_compra,
          preco_venda,
          quantidade,
          estoque_minimo,
          fornecedor,
          unidade,
          localizacao,
          observacoes,
          ativo
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)
      `)
      .run(
        produto.nome,
        produto.codigo_barras,
        produto.categoria,
        produto.subcategoria,
        produto.marca,
        produto.preco_compra,
        produto.preco_venda,
        produto.quantidade,
        produto.estoque_minimo,
        produto.fornecedor,
        produto.unidade,
        produto.localizacao,
        produto.observacoes
      );

    if (produto.quantidade > 0) {
      db.prepare(`
        INSERT INTO movimentacoes_estoque
        (produto_id, tipo, quantidade, descricao)
        VALUES (?, ?, ?, ?)
      `).run(
        result.lastInsertRowid,
        "entrada",
        produto.quantidade,
        "Estoque inicial do produto"
      );
    }

    res.status(201).json({
      id: result.lastInsertRowid,
      mensagem: "Produto cadastrado com sucesso!",
    });
  } catch (error) {
    if (error.message.includes("UNIQUE")) {
      return res.status(400).json({ erro: "Código de barras já cadastrado." });
    }

    res.status(500).json({ erro: error.message });
  }
});

router.put("/:id", (req, res) => {
  try {
    const { id } = req.params;

    const produtoAtual = db
      .prepare(`SELECT * FROM produtos WHERE id = ? AND ativo = 1`)
      .get(id);

    if (!produtoAtual) {
      return res.status(404).json({ erro: "Produto não encontrado." });
    }

    const {
      nome,
      name,
      codigo_barras,
      barcode,
      categoria,
      category,
      subcategoria,
      subcategory,
      marca,
      brand,
      preco_compra,
      purchasePrice,
      cost,
      preco_venda,
      salePrice,
      price,
      quantidade,
      quantity,
      estoque_minimo,
      minQuantity,
      minStock,
      fornecedor,
      supplier,
      unidade,
      unit,
      localizacao,
      location,
      observacoes,
      notes,
    } = req.body;

    const novaQuantidade = Number(quantidade ?? quantity ?? produtoAtual.quantidade ?? 0);

    const produto = {
      nome: nome || name || produtoAtual.nome,
      codigo_barras:
        String(codigo_barras ?? barcode ?? produtoAtual.codigo_barras ?? "").trim() || null,
      categoria: categoria || category || produtoAtual.categoria || "outros",
      subcategoria: subcategoria || subcategory || produtoAtual.subcategoria || "",
      marca: marca || brand || produtoAtual.marca || "",
      preco_compra: Number(preco_compra ?? purchasePrice ?? cost ?? produtoAtual.preco_compra ?? 0),
      preco_venda: Number(preco_venda ?? salePrice ?? price ?? produtoAtual.preco_venda ?? 0),
      quantidade: novaQuantidade,
      estoque_minimo: Number(
        estoque_minimo ?? minQuantity ?? minStock ?? produtoAtual.estoque_minimo ?? 5
      ),
      fornecedor: fornecedor || supplier || produtoAtual.fornecedor || "",
      unidade: unidade || unit || produtoAtual.unidade || "UN",
      localizacao: localizacao || location || produtoAtual.localizacao || "",
      observacoes: observacoes || notes || produtoAtual.observacoes || "",
    };

    if (!produto.nome) {
      return res.status(400).json({ erro: "Nome do produto é obrigatório." });
    }

    if (produto.preco_venda <= 0) {
      return res.status(400).json({ erro: "Preço de venda inválido." });
    }

    db.prepare(`
      UPDATE produtos SET
        nome = ?,
        codigo_barras = ?,
        categoria = ?,
        subcategoria = ?,
        marca = ?,
        preco_compra = ?,
        preco_venda = ?,
        quantidade = ?,
        estoque_minimo = ?,
        fornecedor = ?,
        unidade = ?,
        localizacao = ?,
        observacoes = ?
      WHERE id = ?
    `).run(
      produto.nome,
      produto.codigo_barras,
      produto.categoria,
      produto.subcategoria,
      produto.marca,
      produto.preco_compra,
      produto.preco_venda,
      produto.quantidade,
      produto.estoque_minimo,
      produto.fornecedor,
      produto.unidade,
      produto.localizacao,
      produto.observacoes,
      id
    );

    const diferenca = produto.quantidade - Number(produtoAtual.quantidade || 0);

    if (diferenca !== 0) {
      db.prepare(`
        INSERT INTO movimentacoes_estoque
        (produto_id, tipo, quantidade, descricao)
        VALUES (?, ?, ?, ?)
      `).run(
        id,
        diferenca > 0 ? "entrada" : "saida",
        Math.abs(diferenca),
        "Ajuste manual pelo cadastro de produto"
      );
    }

    res.json({ mensagem: "Produto atualizado com sucesso!" });
  } catch (error) {
    if (error.message.includes("UNIQUE")) {
      return res.status(400).json({ erro: "Código de barras já cadastrado." });
    }

    res.status(500).json({ erro: error.message });
  }
});

router.delete("/:id", (req, res) => {
  try {
    const { id } = req.params;

    db.prepare(`
      UPDATE produtos SET ativo = 0 WHERE id = ?
    `).run(id);

    res.json({ mensagem: "Produto removido com sucesso!" });
  } catch (error) {
    res.status(500).json({ erro: error.message });
  }
});

export default router;