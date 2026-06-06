import Database from "better-sqlite3";

const dbPath = process.env.BELLE_DB_PATH || "belle.db";
const db = new Database(dbPath);

db.pragma("foreign_keys = ON");

db.exec(`
  CREATE TABLE IF NOT EXISTS produtos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    codigo_barras TEXT UNIQUE,
    categoria TEXT,
    subcategoria TEXT,
    marca TEXT,
    preco_compra REAL DEFAULT 0,
    preco_venda REAL NOT NULL,
    quantidade INTEGER DEFAULT 0,
    estoque_minimo INTEGER DEFAULT 5,
    fornecedor TEXT,
    unidade TEXT DEFAULT 'UN',
    localizacao TEXT,
    observacoes TEXT,
    data_cadastro TEXT DEFAULT CURRENT_TIMESTAMP,
    ativo INTEGER DEFAULT 1
  );

  CREATE TABLE IF NOT EXISTS vendas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    cliente TEXT,
    subtotal REAL NOT NULL,
    desconto REAL DEFAULT 0,
    total REAL NOT NULL,
    forma_pagamento TEXT NOT NULL,
    data_venda TEXT DEFAULT CURRENT_TIMESTAMP,
    status TEXT DEFAULT 'finalizada',
    motivo_cancelamento TEXT,
    data_cancelamento TEXT
  );

  CREATE TABLE IF NOT EXISTS itens_venda (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    venda_id INTEGER NOT NULL,
    produto_id INTEGER NOT NULL,
    nome_produto TEXT NOT NULL,
    quantidade INTEGER NOT NULL,
    preco_unitario REAL NOT NULL,
    subtotal REAL NOT NULL,
    FOREIGN KEY (venda_id) REFERENCES vendas(id),
    FOREIGN KEY (produto_id) REFERENCES produtos(id)
  );

  CREATE TABLE IF NOT EXISTS movimentacoes_estoque (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    produto_id INTEGER NOT NULL,
    tipo TEXT NOT NULL,
    quantidade INTEGER NOT NULL,
    descricao TEXT,
    data_movimentacao TEXT DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (produto_id) REFERENCES produtos(id)
  );

  CREATE TABLE IF NOT EXISTS notas_fiscais (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    venda_id INTEGER NOT NULL,
    referencia TEXT NOT NULL UNIQUE,
    status TEXT,
    chave_nfe TEXT,
    numero TEXT,
    serie TEXT,
    caminho_xml TEXT,
    caminho_pdf TEXT,
    xml TEXT,
    pdf_base64 TEXT,
    mensagem_sefaz TEXT,
    data_emissao TEXT DEFAULT CURRENT_TIMESTAMP,
    data_cancelamento TEXT,
    motivo_cancelamento TEXT,
    FOREIGN KEY (venda_id) REFERENCES vendas(id)
  );
  CREATE TABLE IF NOT EXISTS usuarios (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nome TEXT NOT NULL,
  email TEXT NOT NULL UNIQUE,
  senha TEXT NOT NULL,
  perfil TEXT NOT NULL DEFAULT 'caixa',
  ativo INTEGER DEFAULT 1,
  criado_em TEXT DEFAULT CURRENT_TIMESTAMP,
  ultimo_acesso TEXT
);
`);

const migrations = [
  `ALTER TABLE produtos ADD COLUMN subcategoria TEXT`,
  `ALTER TABLE produtos ADD COLUMN marca TEXT`,
  `ALTER TABLE produtos ADD COLUMN unidade TEXT DEFAULT 'UN'`,
  `ALTER TABLE produtos ADD COLUMN localizacao TEXT`,
  `ALTER TABLE produtos ADD COLUMN observacoes TEXT`,

  `ALTER TABLE vendas ADD COLUMN status TEXT DEFAULT 'finalizada'`,
  `ALTER TABLE vendas ADD COLUMN motivo_cancelamento TEXT`,
  `ALTER TABLE vendas ADD COLUMN data_cancelamento TEXT`,

  `ALTER TABLE notas_fiscais ADD COLUMN xml TEXT`,
  `ALTER TABLE notas_fiscais ADD COLUMN pdf_base64 TEXT`,
  `ALTER TABLE notas_fiscais ADD COLUMN data_cancelamento TEXT`,
  `ALTER TABLE notas_fiscais ADD COLUMN motivo_cancelamento TEXT`,
];
for (const migration of migrations) {
  try {
    db.prepare(migration).run();
  } catch {}
}

const existeDono = db.prepare(`
  SELECT id FROM usuarios
  WHERE email = ?
`).get("admin@depositosantana.com");

if (!existeDono) {
  db.prepare(`
    INSERT INTO usuarios
    (nome, email, senha, perfil)
    VALUES (?, ?, ?, ?)
  `).run(
    "Administrador",
    "admin@depositosantana.com",
    "$2a$10$6Rj9QzH5I2C1xQfF6qZQeOV8zA5Q0N2iXlM4g6a6nQxM4Xx4mN3sK",
    "dono"
  );
}

export default db;