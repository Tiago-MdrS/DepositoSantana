import db from "../database.js";

export async function emitirNFCe(vendaId) {
  const venda = db.prepare("SELECT * FROM vendas WHERE id = ?").get(vendaId);

  if (!venda) {
    throw new Error("Venda não encontrada.");
  }

  const referencia = `VENDA_${vendaId}_${Date.now()}`;

  db.prepare(`
    INSERT INTO notas_fiscais (
      venda_id,
      referencia,
      status,
      mensagem_sefaz
    ) VALUES (?, ?, ?, ?)
  `).run(
    vendaId,
    referencia,
    "pendente_configuracao_focus",
    "Focus NFe ainda não configurado"
  );

  return db
    .prepare("SELECT * FROM notas_fiscais WHERE referencia = ?")
    .get(referencia);
}

export async function consultarNFCe(vendaId) {
  const nota = db
    .prepare("SELECT * FROM notas_fiscais WHERE venda_id = ? ORDER BY id DESC")
    .get(vendaId);

  if (!nota) {
    throw new Error("Nota fiscal não encontrada.");
  }

  return nota;
}

export async function cancelarNFCe(vendaId, justificativa) {
  const nota = db
    .prepare("SELECT * FROM notas_fiscais WHERE venda_id = ? ORDER BY id DESC")
    .get(vendaId);

  if (!nota) {
    throw new Error("Nota fiscal não encontrada.");
  }

  db.prepare(`
    UPDATE notas_fiscais
    SET 
      status = ?,
      data_cancelamento = CURRENT_TIMESTAMP,
      motivo_cancelamento = ?
    WHERE id = ?
  `).run("cancelada", justificativa, nota.id);

  return db.prepare("SELECT * FROM notas_fiscais WHERE id = ?").get(nota.id);
}

export async function baixarXmlNFCe(vendaId) {
  const nota = await consultarNFCe(vendaId);

  if (!nota.xml) {
    throw new Error("XML ainda não disponível.");
  }

  return nota.xml;
}

export async function baixarPdfNFCe(vendaId) {
  throw new Error("PDF/DANFE ainda não disponível. Configure a Focus NFe.");
}