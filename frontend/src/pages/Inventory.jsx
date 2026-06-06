import React, { useEffect, useMemo, useState, useRef } from "react";
import {
  Plus,
  Edit2,
  Trash2,
  AlertTriangle,
  Filter,
  ScanBarcode,
  Search,
  Package,
} from "lucide-react";
import { useStore } from "../store";
import {
  getProducts,
  createProduct,
  editProduct,
  removeProduct,
} from "../services/api";

const CATEGORIES = {
  maquiagens: {
    label: "Maquiagens",
    sub: [
      "Base", "Blush", "Contorno", "Corretivo", "Delineador",
      "Esponjas", "Fixador", "Gloss", "Iluminador", "Lápis",
      "Máscara de Cílios", "Outros", "Paletas", "Pincéis", "Pó", "Batom",
    ],
  },
  cozinha: {
    label: "Cozinha",
    sub: [
      "Afiadores e Pedras de Afiar", "Bandejas para Servir", "Bombas de Água",
      "Descansos de Panela", "Espátulas", "Facas", "Facas Damasco",
      "Filtros de Café", "Frigideiras", "Maçaricos e Acendedor",
      "Moedor e Misturador", "Panelas", "Peneiras", "Processadores de Alimentos",
      "Raladores", "Ralos", "Saca-rolhas e Abridores", "Talher de Bamboo",
      "Talheres de Mesa", "Talheres de Servir", "Tábuas",
      "Utilidades de Cozinha", "Utensílios de Churrasco",
      "Utensílios de Cozinha", "Utensílios de Silicone",
    ],
  },
  camping: {
    label: "Camping",
    sub: ["Canivetes", "Facas Esportivas", "Facões Esportivos", "Fogareiros", "Lanternas"],
  },
  ferramentas: {
    label: "Ferramentas",
    sub: [
      "Abraçadeiras Metálicas", "Abraçadeiras de Nylon",
      "Acessórios para Parafusadeira", "Chaves", "Discos",
      "Escovas de Aço", "Ferramentas Diversas", "Ferramentas de Tapeceiro",
      "Fitas Isolantes", "Pontas Duplas", "Trenas",
    ],
  },
  utilidades_gerais: {
    label: "Utilidades Gerais",
    sub: [
      "Bombas de Ar", "Colas Instantâneas", "Elásticos com Gancho",
      "Funis", "Ganchos", "Iscas Adesivas", "Kits de Reparo e Fecho Cadeado",
      "Papelaria Fitas", "Prendedores de Carga", "Pulverizadores",
    ],
  },
  cuidados_pessoais: {
    label: "Cuidados Pessoais",
    sub: [
      "Barbearia", "Barbeadores e Depiladores", "Cortadores de Unha",
      "Manicure", "Pinças", "Tesouras", "Tesouras Multiúso",
      "Tesouras Profissionais", "Tesouras de Unha", "Unhas Postiças",
    ],
  },
  diversos: {
    label: "Diversos",
    sub: [
      "Balança de Bioimpedância", "Balanças", "Chaveiros", "Jogos",
      "Outros", "Tapete", "Toalhas de Microfibra", "Utensílios de Limpeza",
    ],
  },
};

const CATEGORY_LIST = [
  { id: "all", label: "Todos" },
  ...Object.entries(CATEGORIES).map(([id, data]) => ({ id, label: data.label })),
];

function getCategoryLabel(id) {
  if (id === "all") return "Todos";
  return CATEGORIES[id]?.label || id || "Outros";
}

function getSubcategories(category) {
  return CATEGORIES[category]?.sub || [];
}

const emptyForm = {
  name: "",
  barcode: "",
  category: "maquiagens",
  subcategory: "",
  brand: "",
  supplier: "",
  purchasePrice: 0,
  salePrice: 0,
  quantity: 0,
  minQuantity: 5,
};

export function Inventory() {
  const { isDarkMode } = useStore();

  const [products, setProducts] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedSubcategory, setSelectedSubcategory] = useState("all");
  const [search, setSearch] = useState("");
  const [formData, setFormData] = useState(emptyForm);
  const [currentPage, setCurrentPage] = useState(1);

  const itemsPerPage = 10;

  // ✅ F2 → Abre cadastro rápido
  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === "F2") {
        e.preventDefault();
        handleOpenModal();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  async function loadProducts() {
    try {
      const data = await getProducts();
      setProducts(Array.isArray(data) ? data : []);
    } catch (error) {
      console.error(error);
      alert("Erro ao carregar produtos. Verifique se o backend está rodando.");
    }
  }

  useEffect(() => {
    loadProducts();
  }, []);

  function normalizeProduct(product) {
    return {
      id: product.id,
      name: product.name || product.nome || "",
      barcode: product.barcode || product.codigo_barras || "",
      category: product.category || product.categoria || "maquiagens",
      subcategory: product.subcategory || product.subcategoria || "",
      brand: product.brand || product.marca || "",
      supplier: product.supplier || product.fornecedor || "",
      purchasePrice: Number(product.purchasePrice || product.preco_compra || 0),
      salePrice: Number(product.salePrice || product.preco_venda || product.price || 0),
      quantity: Number(product.quantity || product.quantidade || 0),
      minQuantity: Number(product.minQuantity || product.estoque_minimo || 0),
    };
  }

  const normalizedProducts = useMemo(
    () => products.map(normalizeProduct),
    [products]
  );

  const availableSubcategories = useMemo(() => {
    if (selectedCategory === "all") return [];
    return getSubcategories(selectedCategory);
  }, [selectedCategory]);

  const filteredProducts = useMemo(() => {
    const term = search.toLowerCase().trim();
    return normalizedProducts.filter((product) => {
      const matchCategory =
        selectedCategory === "all" || product.category === selectedCategory;
      const matchSubcategory =
        selectedSubcategory === "all" || product.subcategory === selectedSubcategory;
      const matchSearch =
        !term ||
        product.name.toLowerCase().includes(term) ||
        product.barcode.toLowerCase().includes(term) ||
        product.category.toLowerCase().includes(term) ||
        product.subcategory.toLowerCase().includes(term) ||
        product.brand.toLowerCase().includes(term) ||
        product.supplier.toLowerCase().includes(term);
      return matchCategory && matchSubcategory && matchSearch;
    });
  }, [normalizedProducts, selectedCategory, selectedSubcategory, search]);

  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage) || 1;

  const paginatedProducts = filteredProducts.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCategory, selectedSubcategory, search]);

  const lowStockProducts = normalizedProducts.filter(
    (p) => Number(p.quantity) <= Number(p.minQuantity)
  );

  const totalStock = normalizedProducts.reduce(
    (acc, p) => acc + Number(p.quantity || 0), 0
  );

  const totalValue = normalizedProducts.reduce(
    (acc, p) => acc + Number(p.salePrice || 0) * Number(p.quantity || 0), 0
  );

  function countByCategory(catId) {
    if (catId === "all") return normalizedProducts.length;
    return normalizedProducts.filter((p) => p.category === catId).length;
  }

  function countBySubcategory(subcategory) {
    return normalizedProducts.filter(
      (p) => p.category === selectedCategory && p.subcategory === subcategory
    ).length;
  }

  function handleCategoryFilter(categoryId) {
    setSelectedCategory(categoryId);
    setSelectedSubcategory("all");
  }

  function handleOpenModal(product = null) {
    if (product) {
      setEditingId(product.id);
      setFormData({
        name: product.name,
        barcode: product.barcode,
        category: product.category || "maquiagens",
        subcategory: product.subcategory || "",
        brand: product.brand || "",
        supplier: product.supplier || "",
        purchasePrice: product.purchasePrice || 0,
        salePrice: product.salePrice || 0,
        quantity: product.quantity || 0,
        minQuantity: product.minQuantity || 5,
      });
    } else {
      setEditingId(null);
      setFormData(emptyForm);
    }
    setShowModal(true);
  }

  function handleBarcodeSearch(code) {
    const barcode = String(code || "").trim();
    if (!barcode) return;

    const product = normalizedProducts.find(
      (p) => String(p.barcode || "").trim() === barcode
    );

    if (product) {
      setEditingId(product.id);
      setFormData({
        name: product.name,
        barcode: product.barcode,
        category: product.category || "maquiagens",
        subcategory: product.subcategory || "",
        brand: product.brand || "",
        supplier: product.supplier || "",
        purchasePrice: product.purchasePrice || 0,
        salePrice: product.salePrice || 0,
        quantity: product.quantity || 0,
        minQuantity: product.minQuantity || 5,
      });
      alert("Produto encontrado no estoque.");
    } else {
      setEditingId(null);
      setFormData((prev) => ({ ...prev, barcode }));
      alert("Produto não encontrado. Cadastre como novo produto.");
    }
  }

  async function handleSubmit(e) {
    e.preventDefault();
    try {
      const payload = {
        nome: formData.name.trim(),
        codigo_barras: String(formData.barcode || "").trim(),
        categoria: formData.category,
        subcategoria: formData.subcategory,
        marca: formData.brand.trim(),
        fornecedor: formData.supplier.trim(),
        preco_compra: Number(formData.purchasePrice || 0),
        preco_venda: Number(formData.salePrice || 0),
        quantidade: Number(formData.quantity || 0),
        estoque_minimo: Number(formData.minQuantity || 0),
      };

      if (!payload.nome) { alert("Informe o nome do produto."); return; }
      if (payload.preco_venda <= 0) { alert("Informe um preço de venda válido."); return; }

      if (editingId) {
        await editProduct(editingId, payload);
      } else {
        await createProduct(payload);
      }

      await loadProducts();
      setShowModal(false);
      setFormData(emptyForm);
      setEditingId(null);
    } catch (error) {
      console.error(error);
      alert(error.message || "Erro ao salvar produto.");
    }
  }

  async function handleDelete(id) {
    const confirmDelete = confirm("Deseja remover este produto?");
    if (!confirmDelete) return;
    try {
      await removeProduct(id);
      await loadProducts();
    } catch (error) {
      console.error(error);
      alert(error.message || "Erro ao remover produto.");
    }
  }

  const card = isDarkMode
    ? "bg-slate-800 border-slate-700"
    : "bg-white border-yellow-300";

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-black">Estoque Geral</h1>
          <p className={`text-sm mt-1 ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
            Controle produtos por categoria, subcategoria, marca, fornecedor, código de barras e estoque.
            {" "}
            <span className="text-yellow-500 font-semibold">F2</span> para cadastro rápido.
          </p>
        </div>

        <button
          onClick={() => handleOpenModal()}
          className="flex items-center justify-center gap-2 bg-yellow-300 hover:bg-yellow-500 text-black px-4 py-2 rounded-lg font-medium shadow-lg transition-all"
        >
          <Plus className="w-5 h-5" />
          Cadastrar Produto
          <span className="text-xs opacity-60 ml-1">[F2]</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-5">
        <SummaryCard title="Total de Produtos" value={normalizedProducts.length} isDarkMode={isDarkMode} />
        <SummaryCard title="Estoque Total" value={`${totalStock} un.`} isDarkMode={isDarkMode} />
        <SummaryCard
          title="Valor em Estoque"
          value={totalValue.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
          isDarkMode={isDarkMode}
        />
        <div className={`border rounded-xl p-5 ${
          lowStockProducts.length > 0
            ? isDarkMode ? "bg-slate-800 border-yellow-500" : "bg-yellow-50 border-yellow-400"
            : card
        }`}>
          <p className={`text-sm font-medium mb-2 flex items-center gap-2 ${isDarkMode ? "text-slate-400" : "text-slate-600"}`}>
            {lowStockProducts.length > 0 && <AlertTriangle className="w-4 h-4 text-yellow-500" />}
            Estoque Baixo
          </p>
          <h3 className={`text-2xl font-bold ${
            lowStockProducts.length > 0 ? "text-yellow-500" : isDarkMode ? "text-white" : "text-gray-900"
          }`}>
            {lowStockProducts.length}
          </h3>
        </div>
      </div>

      <div className={`${card} border rounded-xl p-4 space-y-4`}>
        <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-2">
            <Filter className={`w-4 h-4 ${isDarkMode ? "text-slate-400" : "text-black"}`} />
            <span className={`text-sm font-semibold text-black ${isDarkMode ? "text-slate-300" : "text-slate-700"}`}>
              Filtros
            </span>
          </div>
          <div className="relative w-full md:w-96">
            <Search className={`absolute left-3 top-2.5 w-5 h-5 ${isDarkMode ? "text-slate-400" : "text-black"}`} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar por nome, código, subcategoria, marca ou fornecedor"
              className={`w-full pl-10 pr-4 py-2 border rounded-lg ${
                isDarkMode
                  ? "bg-slate-700 border-slate-600 text-black placeholder:text-slate-400"
                  : "bg-white border-yellow-300 text-gray-900"
              }`}
            />
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          {CATEGORY_LIST.map((cat) => {
            const count = countByCategory(cat.id);
            if (cat.id !== "all" && count === 0) return null;
            const active = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                onClick={() => handleCategoryFilter(cat.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium transition-all border ${
                  active
                    ? "bg-yellow-400 text-black border-yellow-400"
                    : isDarkMode
                    ? "bg-slate-700 text-slate-300 border-slate-600 hover:border-yellow-400"
                    : "bg-yellow-100 text-slate-700 border-yellow-200 hover:bg-yellow-200"
                }`}
              >
                {cat.label}
                <span className={`text-xs px-1.5 py-0.5 rounded-full ${
                  active ? "bg-yellow-500 text-black" : isDarkMode ? "bg-slate-600 text-slate-300" : "bg-black text-slate-500"
                }`}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {selectedCategory !== "all" && (
          <div className={`mt-3 rounded-xl border p-4 ${isDarkMode ? "bg-slate-900/40 border-slate-700" : "bg-slate-50 border-slate-200"}`}>
            <div className="flex items-center justify-between mb-3">
              <div>
                <p className={`text-xs font-bold uppercase tracking-wider ${isDarkMode ? "text-slate-300" : "text-slate-600"}`}>
                  Subcategorias
                </p>
                <p className={`text-xs mt-0.5 ${isDarkMode ? "text-slate-500" : "text-slate-400"}`}>
                  {getCategoryLabel(selectedCategory)}
                </p>
              </div>
              <span className={`text-xs px-2 py-1 rounded-lg font-semibold ${
                isDarkMode ? "bg-slate-800 text-slate-300" : "bg-white text-slate-500 border border-slate-200"
              }`}>
                {availableSubcategories.length} opções
              </span>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 xl:grid-cols-5 gap-2">
              <button
                onClick={() => setSelectedSubcategory("all")}
                className={`px-3 py-2 rounded-lg text-xs font-semibold border text-left transition-all ${
                  selectedSubcategory === "all"
                    ? "bg-yellow-400 text-black border-yellow-400 shadow-sm"
                    : isDarkMode
                    ? "bg-slate-800 text-slate-300 border-slate-700 hover:border-yellow-400"
                    : "bg-white text-slate-700 border-slate-200 hover:border-yellow-300 hover:bg-yellow-100"
                }`}
              >
                Todas
              </button>
              {availableSubcategories.map((sub) => {
                const count = countBySubcategory(sub);
                const active = selectedSubcategory === sub;
                return (
                  <button
                    key={sub}
                    onClick={() => setSelectedSubcategory(sub)}
                    className={`px-3 py-2 rounded-lg text-xs font-semibold border text-left transition-all ${
                      active
                        ? "bg-yellow-400 text-black border-yellow-400 shadow-sm"
                        : isDarkMode
                        ? "bg-slate-800 text-slate-300 border-slate-700 hover:border-yellow-400"
                        : "bg-white text-slate-700 border-slate-200 hover:border-yellow-300 hover:bg-yellow-100"
                    }`}
                  >
                    <span className="block truncate">{sub}</span>
                    {count > 0 && (
                      <span className={`block mt-1 text-[10px] ${active ? "text-yellow-100" : "text-slate-400"}`}>
                        {count} produto{count > 1 ? "s" : ""}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {normalizedProducts.length === 0 ? (
        <EmptyState isDarkMode={isDarkMode} onCreate={() => handleOpenModal()} />
      ) : filteredProducts.length === 0 ? (
        <div className={`${card} border rounded-xl p-10 flex flex-col items-center justify-center text-center`}>
          <Package className="w-10 h-10 text-yellow-500 mb-3" />
          <p className={isDarkMode ? "text-slate-400" : "text-black"}>
            Nenhum produto encontrado com os filtros atuais.
          </p>
        </div>
      ) : (
        <div className={`${card} border rounded-xl overflow-hidden`}>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1250px]">
              <thead>
                <tr className={`border-b ${isDarkMode ? "border-slate-700 bg-slate-700" : "border-yellow-300 bg-yellow-100"}`}>
                  {["Produto","Código","Categoria","Subcategoria","Marca","Fornecedor","Compra","Venda","Qtd.","Mín.","Status","Ações"].map((h) => (
                    <th key={h} className={`px-4 py-4 text-left text-sm font-semibold ${isDarkMode ? "text-slate-300" : "text-slate-700"}`}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {paginatedProducts.map((product) => (
                  <tr key={product.id} className={`border-b transition-colors ${
                    isDarkMode ? "border-slate-700 hover:bg-yellow-400/10" : "border-yellow-300 hover:bg-yellow-100"
                  }`}>
                    <td className={`px-4 py-4 text-sm font-medium ${isDarkMode ? "text-white" : "text-gray-900"}`}>{product.name}</td>
                    <td className={`px-4 py-4 text-sm ${isDarkMode ? "text-slate-300" : "text-slate-600"}`}>
                      {product.barcode ? (
                        <span className="flex items-center gap-2">
                          <ScanBarcode className="w-4 h-4 text-black" />
                          {product.barcode}
                        </span>
                      ) : "—"}
                    </td>
                    <td className="px-4 py-4">
                      <span className="inline-block bg-yellow-100 text-yellow-700 px-3 py-1 rounded-full text-xs font-bold">
                        {getCategoryLabel(product.category)}
                      </span>
                    </td>
                    <td className={`px-4 py-4 text-sm ${isDarkMode ? "text-slate-300" : "text-slate-600"}`}>{product.subcategory || "—"}</td>
                    <td className={`px-4 py-4 text-sm ${isDarkMode ? "text-slate-300" : "text-slate-600"}`}>{product.brand || "—"}</td>
                    <td className={`px-4 py-4 text-sm ${isDarkMode ? "text-slate-300" : "text-slate-600"}`}>{product.supplier || "—"}</td>
                    <td className={`px-4 py-4 text-sm ${isDarkMode ? "text-slate-300" : "text-slate-600"}`}>
                      {product.purchasePrice.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                    </td>
                    <td className={`px-4 py-4 text-sm font-semibold ${isDarkMode ? "text-white" : "text-gray-900"}`}>
                      {product.salePrice.toLocaleString("pt-BR", { style: "currency", currency: "BRL" })}
                    </td>
                    <td className={`px-4 py-4 text-sm font-semibold ${isDarkMode ? "text-white" : "text-gray-900"}`}>{product.quantity}</td>
                    <td className={`px-4 py-4 text-sm ${isDarkMode ? "text-slate-300" : "text-slate-600"}`}>{product.minQuantity}</td>
                    <td className="px-4 py-4">
                      {Number(product.quantity) === 0 ? (
                        <Badge color="red" text="Sem Estoque" />
                      ) : Number(product.quantity) <= Number(product.minQuantity) ? (
                        <Badge color="yellow" text="Baixo" />
                      ) : (
                        <Badge color="green" text="OK" />
                      )}
                    </td>
                    <td className="px-4 py-4">
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleOpenModal(product)}
                          className={`p-2 rounded-lg transition-all ${
                            isDarkMode
                              ? "hover:bg-yellow-600 text-slate-300 hover:text-white"
                              : "hover:bg-yellow-600 text-yellow-600 hover:text-white"
                          }`}
                          title="Editar"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(product.id)}
                          className="p-2 rounded-lg hover:bg-red-500 hover:text-white text-red-400 transition-colors"
                          title="Excluir"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {totalPages > 1 && (
            <div className={`flex flex-col gap-3 md:flex-row md:items-center md:justify-between px-4 py-3 border-t ${
              isDarkMode ? "border-slate-700" : "border-yellow-300"
            }`}>
              <p className={`text-sm ${isDarkMode ? "text-slate-300" : "text-black"}`}>
                Mostrando {paginatedProducts.length} de {filteredProducts.length} produto(s)
              </p>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setCurrentPage((prev) => Math.max(prev - 1, 1))}
                  disabled={currentPage === 1}
                  className="px-4 py-2 rounded-lg bg-yellow-300 hover:bg-yellow-500 text-black font-semibold disabled:opacity-40 disabled:cursor-not-allowed transition"
                >
                  Anterior
                </button>

                <span className={`px-3 py-2 text-sm font-semibold ${isDarkMode ? "text-white" : "text-black"}`}>
                  Página {currentPage} de {totalPages}
                </span>

                <button
                  type="button"
                  onClick={() => setCurrentPage((prev) => Math.min(prev + 1, totalPages))}
                  disabled={currentPage === totalPages}
                  className="px-4 py-2 rounded-lg bg-yellow-300 hover:bg-yellow-500 text-black font-semibold disabled:opacity-40 disabled:cursor-not-allowed transition"
                >
                  Próxima
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {showModal && (
        <ProductModal
          isDarkMode={isDarkMode}
          editingId={editingId}
          formData={formData}
          setFormData={setFormData}
          onClose={() => setShowModal(false)}
          onSubmit={handleSubmit}
          onBarcodeSearch={handleBarcodeSearch}
        />
      )}
    </div>
  );
}

function SummaryCard({ title, value, isDarkMode }) {
  return (
    <div className={`border rounded-xl p-5 ${isDarkMode ? "bg-slate-800 border-slate-700" : "bg-white border-yellow-300"}`}>
      <p className={`text-sm font-medium mb-2 ${isDarkMode ? "text-slate-400" : "text-slate-600"}`}>{title}</p>
      <h3 className={`text-2xl font-bold ${isDarkMode ? "text-white" : "text-gray-900"}`}>{value}</h3>
    </div>
  );
}

function Badge({ color, text }) {
  const colors = { red: "bg-red-500", yellow: "bg-yellow-500", green: "bg-green-500" };
  return (
    <span className={`inline-block ${colors[color]} text-white px-3 py-1 rounded-full text-xs font-bold`}>
      {text}
    </span>
  );
}

function EmptyState({ isDarkMode, onCreate }) {
  return (
    <div className={`border rounded-xl p-12 flex flex-col items-center justify-center text-center ${
      isDarkMode ? "bg-slate-800 border-slate-700" : "bg-white border-yellow-300"
    }`}>
      <div className="w-16 h-16 rounded-full bg-yellow-600/10 flex items-center justify-center mb-4">
        <ScanBarcode className="w-8 h-8 text-yellow-600" />
      </div>
      <h2 className={`text-xl font-bold mb-2 ${isDarkMode ? "text-white" : "text-gray-900"}`}>
        Nenhum produto cadastrado
      </h2>
      <p className={`text-sm max-w-md mb-6 ${isDarkMode ? "text-slate-400" : "text-black"}`}>
        Cadastre produtos por categoria e subcategoria.
      </p>
      <button
        onClick={onCreate}
        className="flex items-center gap-2 bg-yellow-300 hover:bg-yellow-500 text-black px-5 py-3 rounded-lg font-medium shadow-lg shadow-yellow-500/20 transition-all"
      >
        <Plus className="w-5 h-5" />
        Cadastrar primeiro produto
      </button>
    </div>
  );
}

function ProductModal({
  isDarkMode,
  editingId,
  formData,
  setFormData,
  onClose,
  onSubmit,
  onBarcodeSearch,
}) {
  const subcategories = getSubcategories(formData.category);

  // ✅ PASSO 2 — Referência para o campo de código de barras
  const barcodeRef = useRef(null);

  // ✅ PASSO 3 — Foco automático ao abrir o modal
  useEffect(() => {
    const timer = setTimeout(() => {
      barcodeRef.current?.focus();
    }, 100);
    return () => clearTimeout(timer);
  }, []);

  // ✅ ESC → fecha modal | ENTER → salva
  useEffect(() => {
    function handleKeyDown(e) {
      if (e.key === "Escape") {
        onClose();
      }
      if (e.key === "Enter" && e.target.tagName !== "TEXTAREA" && e.target.tagName !== "INPUT") {
        e.preventDefault();
        document.querySelector("form")?.requestSubmit();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  function handleCategoryChange(value) {
    setFormData({ ...formData, category: value, subcategory: "" });
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className={`border rounded-xl p-8 w-full max-w-2xl max-h-[90vh] overflow-y-auto ${
        isDarkMode ? "bg-slate-800 border-slate-700" : "bg-white border-yellow-300"
      }`}>
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className={`text-2xl font-bold ${isDarkMode ? "text-white" : "text-gray-900"}`}>
              {editingId ? "Editar Produto" : "Novo Produto"}
            </h2>
            <p className={`text-xs mt-1 ${isDarkMode ? "text-slate-400" : "text-slate-500"}`}>
              <span className="font-semibold">ESC</span> para fechar &nbsp;·&nbsp;
              <span className="font-semibold">ENTER</span> para salvar
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className={`p-2 rounded-lg transition-colors ${
              isDarkMode ? "hover:bg-slate-700 text-slate-400" : "hover:bg-yellow-100 text-slate-500"
            }`}
          >
            ✕
          </button>
        </div>

        <form onSubmit={onSubmit} className="space-y-4">
          <InputField
            label="Nome do Produto"
            placeholder="Ex: Batom, panela, faca, lanterna, chaveiro..."
            value={formData.name}
            onChange={(value) => setFormData({ ...formData, name: value })}
            isDarkMode={isDarkMode}
            required
          />

          {/* ✅ PASSO 4 — Campo de código de barras com ref para foco automático */}
          <div>
            <label className={`block text-sm font-medium mb-2 ${isDarkMode ? "text-slate-300" : "text-black"}`}>
              Código de Barras
            </label>
            <div className="relative">
              <ScanBarcode className={`absolute left-3 top-2.5 w-5 h-5 ${isDarkMode ? "text-slate-400" : "text-black"}`} />
              <input
                ref={barcodeRef}
                type="text"
                placeholder="Bipe ou digite o código"
                value={formData.barcode}
                onChange={(e) => setFormData({ ...formData, barcode: e.target.value })}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    onBarcodeSearch(e.target.value);
                  }
                }}
                className={`w-full pl-10 pr-4 py-2 border rounded-lg ${
                  isDarkMode
                    ? "bg-slate-700 border-slate-600 text-white placeholder:text-gray-400"
                    : "bg-white border-yellow-300 text-black placeholder:text-gray-500"
                }`}
              />
            </div>
            <p className={`text-xs mt-1 ${isDarkMode ? "text-slate-400" : "text-black"}`}>
              Leitor USB funciona como teclado: clique no campo e bipe o produto.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <SelectField
              label="Categoria"
              value={formData.category}
              onChange={handleCategoryChange}
              isDarkMode={isDarkMode}
              options={CATEGORY_LIST.filter((c) => c.id !== "all")}
            />
            <SelectField
              label="Subcategoria"
              value={formData.subcategory}
              onChange={(value) => setFormData({ ...formData, subcategory: value })}
              isDarkMode={isDarkMode}
              options={subcategories.map((sub) => ({ id: sub, label: sub }))}
              placeholder="Selecione a subcategoria"
            />
          </div>

          <div className="grid grid-cols-1 gap-4">
            <InputField
              label="Marca"
              placeholder="Ex: Ruby Rose, Importado, Sem marca..."
              value={formData.brand}
              onChange={(value) => setFormData({ ...formData, brand: value })}
              isDarkMode={isDarkMode}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <InputField
              label="Preço de Compra (R$)"
              type="number"
              value={formData.purchasePrice}
              onChange={(value) => setFormData({ ...formData, purchasePrice: value })}
              isDarkMode={isDarkMode}
              step="0.01"
              min="0"
            />
            <InputField
              label="Preço de Venda (R$)"
              type="number"
              value={formData.salePrice}
              onChange={(value) => setFormData({ ...formData, salePrice: value })}
              isDarkMode={isDarkMode}
              required
              step="0.01"
              min="0"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <InputField
              label="Quantidade"
              type="number"
              value={formData.quantity}
              onChange={(value) => setFormData({ ...formData, quantity: value })}
              isDarkMode={isDarkMode}
              required
              min="0"
            />
            <InputField
              label="Estoque Mínimo"
              type="number"
              value={formData.minQuantity}
              onChange={(value) => setFormData({ ...formData, minQuantity: value })}
              isDarkMode={isDarkMode}
              required
              min="0"
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className={`flex-1 px-4 py-2 rounded-lg font-medium transition-colors ${
                isDarkMode
                  ? "bg-slate-700 hover:bg-slate-600 text-white"
                  : "bg-slate-200 hover:bg-slate-300 text-gray-900"
              }`}
            >
              Cancelar <span className="text-xs opacity-50">[ESC]</span>
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 bg-yellow-300 hover:bg-yellow-500 text-black rounded-lg font-medium transition-colors"
            >
              {editingId ? "Atualizar" : "Cadastrar"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function SelectField({ label, value, onChange, isDarkMode, options = [], placeholder }) {
  const [open, setOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const selected = options.find((o) => o.id === value);
  const filteredOptions = options.filter((option) =>
    option.label.toLowerCase().includes(searchTerm.toLowerCase())
  );

  function handleSelect(optionId) {
    onChange(optionId);
    setOpen(false);
    setSearchTerm("");
  }

  return (
    <div className="relative">
      <label className={`block text-sm font-medium mb-2 ${isDarkMode ? "text-slate-300" : "text-slate-700"}`}>
        {label}
      </label>
      <div
        onClick={() => setOpen(true)}
        className={`w-full px-4 py-2 border rounded-lg cursor-pointer flex justify-between items-center ${
          isDarkMode ? "bg-slate-700 border-slate-600 text-white" : "bg-white border-yellow-300 text-black"
        }`}
      >
        <span className={selected ? "" : "text-gray-400"}>
          {selected?.label || placeholder || "Selecione"}
        </span>
        <span className="text-xs">▼</span>
      </div>

      {open && (
        <div className={`absolute z-[9999] mt-1 w-full rounded-lg border shadow-lg overflow-hidden ${
          isDarkMode ? "bg-slate-800 border-slate-700" : "bg-white border-yellow-300"
        }`}>
          <div className="p-2 border-b border-yellow-200">
            <input
              autoFocus
              type="text"
              placeholder="Digite para buscar..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={`w-full px-3 py-2 border rounded-lg text-sm outline-none ${
                isDarkMode
                  ? "bg-slate-700 border-slate-600 text-white placeholder:text-slate-400"
                  : "bg-white border-yellow-300 text-black placeholder:text-gray-400"
              }`}
            />
          </div>
          <div className="max-h-52 overflow-y-auto">
            {placeholder && (
              <div
                onClick={() => handleSelect("")}
                className={`px-4 py-2 text-sm cursor-pointer transition ${
                  isDarkMode ? "text-white hover:bg-yellow-500/20" : "text-black hover:bg-yellow-100"
                }`}
              >
                {placeholder}
              </div>
            )}
            {filteredOptions.length === 0 ? (
              <div className={`px-4 py-3 text-sm ${isDarkMode ? "text-slate-300" : "text-black"}`}>
                Nenhuma opção encontrada
              </div>
            ) : (
              filteredOptions.map((option) => (
                <div
                  key={option.id}
                  onClick={() => handleSelect(option.id)}
                  className={`px-4 py-2 text-sm cursor-pointer transition ${
                    value === option.id
                      ? "bg-yellow-300 text-black font-semibold"
                      : isDarkMode
                      ? "text-white hover:bg-yellow-500/20"
                      : "text-black hover:bg-yellow-100"
                  }`}
                >
                  {option.label}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function InputField({ label, type = "text", placeholder, value, onChange, isDarkMode, required = false, step, min }) {
  return (
    <div>
      <label className={`block text-sm font-medium mb-2 ${isDarkMode ? "text-slate-300" : "text-slate-700"}`}>
        {label}
      </label>
      <input
        type={type}
        placeholder={placeholder}
        value={value}
        step={step}
        min={min}
        onChange={(e) => onChange(e.target.value)}
        className={`w-full px-4 py-2 border rounded-lg ${
          isDarkMode
            ? "bg-slate-700 border-slate-600 text-white placeholder:text-slate-400"
            : "bg-white border-yellow-300 text-black placeholder:text-gray-500"
        }`}
        required={required}
      />
    </div>
  );
}