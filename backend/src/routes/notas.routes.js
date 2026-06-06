import express from "express";
import {
  emitirNFCe,
  consultarNFCe,
  cancelarNFCe,
  baixarXmlNFCe,
  baixarPdfNFCe,
} from "../services/notaFiscal.services.js";

const router = express.Router();

router.post("/vendas/:vendaId/emitir-nota", async (req, res) => {
  try {
    const nota = await emitirNFCe(req.params.vendaId);
    res.json(nota);
  } catch (error) {
    res.status(400).json({ erro: error.message });
  }
});

router.get("/vendas/:vendaId/nota", async (req, res) => {
  try {
    const nota = await consultarNFCe(req.params.vendaId);
    res.json(nota);
  } catch (error) {
    res.status(400).json({ erro: error.message });
  }
});

router.delete("/vendas/:vendaId/nota", async (req, res) => {
  try {
    const nota = await cancelarNFCe(
      req.params.vendaId,
      req.body.justificativa
    );
    res.json(nota);
  } catch (error) {
    res.status(400).json({ erro: error.message });
  }
});

router.get("/vendas/:vendaId/nota/xml", async (req, res) => {
  try {
    const xml = await baixarXmlNFCe(req.params.vendaId);

    res.setHeader("Content-Type", "application/xml");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename=nota-${req.params.vendaId}.xml`
    );

    res.send(xml);
  } catch (error) {
    res.status(400).json({ erro: error.message });
  }
});

router.get("/vendas/:vendaId/nota/pdf", async (req, res) => {
  try {
    const pdf = await baixarPdfNFCe(req.params.vendaId);

    res.setHeader("Content-Type", "application/pdf");
    res.setHeader(
      "Content-Disposition",
      `inline; filename=danfe-${req.params.vendaId}.pdf`
    );

    res.send(pdf);
  } catch (error) {
    res.status(400).json({ erro: error.message });
  }
});

export default router;