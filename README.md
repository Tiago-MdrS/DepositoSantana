````md
# 🏪 Santana PDV Pro

![Status](https://img.shields.io/badge/status-production--ready-green)
![Version](https://img.shields.io/badge/version-1.0-blue)
![License](https://img.shields.io/badge/license-MIT-black)
![Stack](https://img.shields.io/badge/stack-React%20%7C%20Node%20%7C%20SQLite-yellow)

Sistema profissional de **PDV (Ponto de Venda)** completo para lojas físicas, com controle de estoque, financeiro, relatórios e backup automático.

---

## 📌 Sobre o Projeto

O **Santana PDV Pro** é um sistema moderno desenvolvido para controle completo de uma loja física, permitindo:

- Registro de vendas em tempo real
- Controle automático de estoque
- Gestão financeira
- Relatórios profissionais (PDF e Excel)
- Backup seguro local

Projetado para uso real em comércio, com foco em desempenho, simplicidade e confiabilidade.

---

## 🚀 Funcionalidades

### 🧾 PDV (Caixa)

- Venda rápida estilo mercado
- Leitura por código de barras
- Carrinho inteligente
- Múltiplas formas de pagamento
- Finalização automática
- Atualização automática de estoque

---

### 📦 Estoque

- Cadastro completo de produtos
- Controle automático de quantidade
- Alerta de estoque baixo
- Histórico de movimentações
- Integração com vendas

---

### 💰 Financeiro

- Registro de despesas
- Controle de receitas
- Cálculo automático de lucro
- Ticket médio

---

### 📊 Dashboard

- Indicadores (KPIs)
- Produtos mais vendidos
- Receita do dia
- Visão geral da loja

---

### 📄 Relatórios

- Exportação em **PDF profissional**
- Exportação em **Excel**
- Filtro por período
- Relatórios com:
  - Vendas
  - Despesas
  - Lucro
- Cabeçalho personalizado com dados da loja

```txt
relatorio-deposito-santana-YYYY-MM-DD.pdf
````

---

### 💾 Backup

* Criação manual
* Backup automático
* Restauração de dados
* Abertura da pasta de backups

```txt
deposito-santana-backup-YYYY-MM-DD_HH-MM-SS.db
```

---

## 🛠️ Tecnologias

### Frontend

* React
* Vite
* Zustand
* Tailwind CSS
* Lucide Icons

### Backend

* Node.js
* Express
* SQLite (better-sqlite3)

### Relatórios

* jsPDF
* jspdf-autotable
* XLSX

---

## ⚙️ Instalação

```bash
git clone https://github.com/seu-usuario/santana-pdv-pro.git
```

### Frontend

```bash
npm install
npm run dev
```

### Backend

```bash
cd backend
npm install
npm run dev
```

---

## 🔌 API

### Produtos

```
GET /produtos
POST /produtos
PUT /produtos/:id
DELETE /produtos/:id
```

### Vendas

```
GET /vendas
POST /vendas
```

---

## 📦 Build

```bash
npm run build
```

---

## 💻 Executável (.exe)

```bash
npm run dist
```

Sistema pronto para uso em loja.

---

## 📁 Estrutura do Projeto

```
src/
├── components/
├── pages/
│   ├── Dashboard.jsx
│   ├── Sales.jsx
│   ├── Inventory.jsx
│   ├── Reports.jsx
│   └── Settings.jsx
├── services/
├── store/
└── App.jsx

backend/
├── routes/
├── utils/
│   └── backup.js
├── database.js
└── server.js
```

---

## ⭐ Diferenciais

* Sistema 100% offline
* Alta performance
* Interface moderna estilo SaaS
* PDV profissional
* Controle automático de estoque
* Backup integrado

---

## 🔮 Roadmap

* [ ] Login e autenticação
* [ ] Multiusuário
* [ ] Impressão de cupom fiscal
* [ ] Integração com pagamentos
* [ ] Gráficos avançados
* [ ] Versão SaaS

---

## 👨‍💻 Autor

**Tiago Madeira**

---

## 💼 Comercial

Sistema pronto para ser utilizado como:

* Software para lojas físicas
* Sistema de PDV completo
* Aplicação desktop (Electron)
* Base para SaaS

---

## ⚠️ Licença

MIT
