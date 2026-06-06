import { useState } from "react";

const API_URL = "https://shower-throwing-void-alan.trycloudflare.com";

export function DonoLogin({ setActivePage }) {
  const [email, setEmail] = useState("admin@depositosantana.com");
  const [senha, setSenha] = useState("123456");
  const [erro, setErro] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleLogin(e) {
    e.preventDefault();
    setErro("");
    setLoading(true);

    try {
      const resposta = await fetch(`${API_URL}/auth/login`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, senha }),
      });

      const dados = await resposta.json();

      if (!resposta.ok) {
        setErro(dados.erro || "Erro ao fazer login");
        return;
      }

      localStorage.setItem("dono_token", dados.token);
      localStorage.setItem("dono_usuario", JSON.stringify(dados.usuario));

      setActivePage("dono-dashboard");
    } catch (error) {
      setErro("Não foi possível conectar ao servidor.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-white p-4">
      <form
        onSubmit={handleLogin}
        className="w-full max-w-md bg-white border border-yellow-300 rounded-2xl shadow-lg p-6"
      >
        <h1 className="text-2xl font-bold text-gray-900 mb-2">
          Painel do Dono
        </h1>

        <p className="text-gray-500 mb-6">
          Acesse para acompanhar vendas e alterar preços.
        </p>

        {erro && (
          <div className="mb-4 bg-red-50 border border-red-200 text-red-700 p-3 rounded-lg">
            {erro}
          </div>
        )}

        <label className="block mb-2 font-semibold text-gray-700">
          E-mail
        </label>
        <input
          className="w-full border border-yellow-300 rounded-xl p-3 mb-4 focus:outline-none focus:ring-2 focus:ring-yellow-300"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          type="email"
        />

        <label className="block mb-2 font-semibold text-gray-700">
          Senha
        </label>
        <input
          className="w-full border border-yellow-300 rounded-xl p-3 mb-6 focus:outline-none focus:ring-2 focus:ring-yellow-300"
          value={senha}
          onChange={(e) => setSenha(e.target.value)}
          type="password"
        />

        <button
          disabled={loading}
          className="w-full bg-yellow-400 hover:bg-yellow-500 text-black font-bold rounded-xl p-3 transition"
        >
          {loading ? "Entrando..." : "Entrar"}
        </button>
      </form>
    </div>
  );
}