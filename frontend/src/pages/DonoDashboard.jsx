import { useEffect, useState } from "react";

const API_URL = "https://shower-throwing-void-alan.trycloudflare.com";

export function DonoDashboard({ setActivePage }) {
  const [resumo, setResumo] = useState(null);
  const [produtos, setProdutos] = useState([]);
  const [busca, setBusca] = useState("");
  const [erro, setErro] = useState("");
  const [loading, setLoading] = useState(true);

  const token = localStorage.getItem("dono_token");

  function sair() {
    localStorage.removeItem("dono_token");
    localStorage.removeItem("dono_usuario");
    setActivePage("dono-login");
  }

  async function carregarDados() {
    try {
      setErro("");

      const [resResumo, resProdutos] = await Promise.all([
        fetch(`${API_URL}/dono/resumo`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }),
        fetch(`${API_URL}/dono/produtos`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }),
      ]);

      if (resResumo.status === 401 || resProdutos.status === 401) {
        sair();
        return;
      }

      const dadosResumo = await resResumo.json();
      const dadosProdutos = await resProdutos.json();

      setResumo(dadosResumo);
      setProdutos(dadosProdutos);
    } catch (error) {
      setErro("Erro ao carregar dados do painel.");
    } finally {
      setLoading(false);
    }
  }

  async function alterarPreco(produto) {
    const novoPreco = window.prompt(
      `Novo preço para ${produto.nome}:`,
      produto.preco_venda
    );

    if (!novoPreco) return;

    const precoConvertido = Number(
      novoPreco.toString().replace(",", ".")
    );

    if (!precoConvertido || precoConvertido <= 0) {
      alert("Preço inválido.");
      return;
    }

    try {
      const resposta = await fetch(
        `${API_URL}/dono/produtos/${produto.id}/preco`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            preco_venda: precoConvertido,
          }),
        }
      );

      const dados = await resposta.json();

      if (!resposta.ok) {
        alert(dados.erro || "Erro ao atualizar preço.");
        return;
      }

      alert("Preço atualizado com sucesso!");
      carregarDados();
    } catch (error) {
      alert("Erro ao conectar com o servidor.");
    }
  }

  useEffect(() => {
    if (!token) {
      setActivePage("dono-login");
      return;
    }

    carregarDados();

    const intervalo = setInterval(() => {
      carregarDados();
    }, 10000);

    return () => clearInterval(intervalo);
  }, []);

  const produtosFiltrados = produtos.filter((produto) =>
    produto.nome.toLowerCase().includes(busca.toLowerCase())
  );

  if (loading) {
    return (
      <div className="min-h-screen bg-white p-6">
        <p className="text-gray-600">Carregando painel do dono...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white p-4 md:p-8">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Painel do Dono
          </h1>
          <p className="text-gray-500">
            Vendas, estoque e alteração de preços.
          </p>
        </div>

        <button
          onClick={sair}
          className="bg-gray-900 text-white px-4 py-2 rounded-xl"
        >
          Sair
        </button>
      </div>

      {erro && (
        <div className="mb-4 bg-red-50 border border-red-200 text-red-700 p-3 rounded-lg">
          {erro}
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className="border border-yellow-300 rounded-2xl p-5 shadow-sm">
          <p className="text-gray-500">Faturamento hoje</p>
          <h2 className="text-2xl font-bold">
          R$ {Number(resumo?.vendasHoje?.faturamento || 0).toLocaleString("pt-BR", {
            minimumFractionDigits: 2,
          })}          </h2>
        </div>

        <div className="border border-yellow-300 rounded-2xl p-5 shadow-sm">
          <p className="text-gray-500">Vendas hoje</p>
          <h2 className="text-2xl font-bold">
            {resumo?.vendasHoje?.quantidade_vendas || 0}
          </h2>
        </div>

        <div className="border border-yellow-300 rounded-2xl p-5 shadow-sm">
          <p className="text-gray-500">Estoque baixo</p>
          <h2 className="text-2xl font-bold">
            {resumo?.estoqueBaixo?.length || 0}
          </h2>
        </div>
      </div>

      <section className="mb-8">
        <h2 className="text-xl font-bold mb-3">Últimas vendas</h2>

        <div className="space-y-3">
          {resumo?.ultimasVendas?.length > 0 ? (
            resumo.ultimasVendas.map((venda) => (
              <div
                key={venda.id}
                className="border border-gray-200 rounded-xl p-4 flex justify-between"
              >
                <div>
                  <p className="font-semibold">
                    {venda.cliente || "Cliente não informado"}
                  </p>
                  <p className="text-sm text-gray-500">
                    {venda.forma_pagamento} - {venda.data_venda}
                  </p>
                </div>

                <strong>
                  R$ {Number(venda.total || 0).toFixed(2)}
                </strong>
              </div>
            ))
          ) : (
            <p className="text-gray-500">Nenhuma venda encontrada.</p>
          )}
        </div>
      </section>

      <section className="mb-8">
        <h2 className="text-xl font-bold mb-3">Estoque baixo</h2>

        <div className="space-y-3">
          {resumo?.estoqueBaixo?.length > 0 ? (
            resumo.estoqueBaixo.map((produto) => (
              <div
                key={produto.id}
                className="border border-red-200 bg-red-50 rounded-xl p-4"
              >
                <p className="font-semibold">{produto.nome}</p>
                <p className="text-sm text-red-700">
                  Qtd: {produto.quantidade} | Mínimo:{" "}
                  {produto.estoque_minimo}
                </p>
              </div>
            ))
          ) : (
            <p className="text-gray-500">Nenhum produto com estoque baixo.</p>
          )}
        </div>
      </section>

      <section>
        <h2 className="text-xl font-bold mb-3">Alterar preços</h2>

        <input
          className="w-full border border-yellow-300 rounded-xl p-3 mb-4"
          placeholder="Buscar produto..."
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
        />

        <div className="space-y-3">
          {produtosFiltrados.map((produto) => (
            <div
              key={produto.id}
              className="border border-gray-200 rounded-xl p-4 flex items-center justify-between gap-4"
            >
              <div>
                <p className="font-semibold">{produto.nome}</p>
                <p className="text-sm text-gray-500">
                  Estoque: {produto.quantidade}
                </p>
                <p className="font-bold text-green-700">
                R$ {Number(produto.preco_venda || 0).toLocaleString("pt-BR", {
                  minimumFractionDigits: 2,
                })}                </p>
              </div>

              <button
                onClick={() => alterarPreco(produto)}
                className="bg-yellow-400 hover:bg-yellow-500 text-black font-bold px-4 py-2 rounded-xl"
              >
                Alterar
              </button>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}