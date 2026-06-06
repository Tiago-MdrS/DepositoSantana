import React, { useEffect, useState } from "react";
import { Settings as SettingsIcon, Save, Crown } from "lucide-react";
import { useStore } from "../store";
import { notify } from "../utils/notify";

function onlyNumbers(value) {
  return value?.replace(/\D/g, "") || "";
}

function maskCNPJ(value) {
  return onlyNumbers(value)
    .slice(0, 14)
    .replace(/^(\d{2})(\d)/, "$1.$2")
    .replace(/^(\d{2})\.(\d{3})(\d)/, "$1.$2.$3")
    .replace(/\.(\d{3})(\d)/, ".$1/$2")
    .replace(/(\d{4})(\d)/, "$1-$2");
}

function maskPhone(value) {
  const numbers = onlyNumbers(value).slice(0, 11);

  if (numbers.length <= 10) {
    return numbers
      .replace(/^(\d{2})(\d)/, "($1) $2")
      .replace(/(\d{4})(\d)/, "$1-$2");
  }

  return numbers
    .replace(/^(\d{2})(\d)/, "($1) $2")
    .replace(/(\d{5})(\d)/, "$1-$2");
}

function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export function Settings({ setActivePage }) {
  const { isDarkMode } = useStore();

  const [storeData, setStoreData] = useState({
    nome: "Depósito Santana",
    cnpj: "",
    telefone: "",
    endereco: "",
    email: "",
    cep: "",
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    const saved = localStorage.getItem("storeData");

    if (saved) {
      setStoreData(JSON.parse(saved));
    }
  }, []);

  async function handleCepChange(value) {
    const cep = onlyNumbers(value).slice(0, 8);

    setStoreData({ ...storeData, cep: value });

    if (cep.length !== 8) return;

    try {
      const res = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
      const data = await res.json();

      if (!data.erro) {
        setStoreData((prev) => ({
          ...prev,
          cep: value,
          endereco: `${data.logradouro}, ${data.bairro} - ${data.localidade}/${data.uf}`,
        }));

        notify.success("Endereço localizado!");
      }
    } catch (err) {
      console.error("Erro ao buscar CEP:", err);
    }
  }

  const handleSubmit = (e) => {
    e.preventDefault();

    const newErrors = {};

    if (onlyNumbers(storeData.cnpj).length !== 14) {
      newErrors.cnpj = "CNPJ inválido";
    }

    if (onlyNumbers(storeData.telefone).length < 10) {
      newErrors.telefone = "Telefone inválido";
    }

    if (storeData.email && !isValidEmail(storeData.email)) {
      newErrors.email = "E-mail inválido";
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      return notify.error("Corrija os campos inválidos");
    }

    localStorage.setItem("storeData", JSON.stringify(storeData));
    notify.success("Configurações salvas com sucesso!");
  };

  const cardClass = `${
    isDarkMode
      ? "bg-slate-900 border-yellow-500/30"
      : "bg-white border-yellow-300"
  } border rounded-xl overflow-hidden max-w-3xl`;

  return (
    <div className="space-y-6">
      <div>
        <h1
          className={`text-3xl font-display font-bold ${
            isDarkMode ? "text-yellow-400" : "text-gray-900"
          }`}
        >
          Configurações
        </h1>

        <p
          className={`text-sm mt-1 ${
            isDarkMode ? "text-slate-400" : "text-slate-600"
          }`}
        >
          Dados da loja
        </p>
      </div>

      <div className={cardClass}>
        <div
          className={`px-6 py-4 border-b ${
            isDarkMode ? "border-yellow-500/20" : "border-yellow-200"
          }`}
        >
          <h2
            className={`font-bold flex items-center gap-2 ${
              isDarkMode ? "text-yellow-400" : "text-gray-900"
            }`}
          >
            <SettingsIcon className="w-5 h-5 text-yellow-500" />
            Dados da Loja
          </h2>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <Input
            label="Nome da Loja"
            value={storeData.nome}
            onChange={(value) =>
              setStoreData({ ...storeData, nome: value })
            }
            isDarkMode={isDarkMode}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="CNPJ"
              value={storeData.cnpj}
              onChange={(value) =>
                setStoreData({ ...storeData, cnpj: maskCNPJ(value) })
              }
              isDarkMode={isDarkMode}
              error={errors.cnpj}
            />

            <Input
              label="Telefone"
              value={storeData.telefone}
              onChange={(value) =>
                setStoreData({ ...storeData, telefone: maskPhone(value) })
              }
              isDarkMode={isDarkMode}
              error={errors.telefone}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Input
              label="CEP"
              value={storeData.cep}
              onChange={handleCepChange}
              isDarkMode={isDarkMode}
            />

            <div className="md:col-span-2">
              <Input
                label="Endereço Completo"
                value={storeData.endereco}
                onChange={(value) =>
                  setStoreData({ ...storeData, endereco: value })
                }
                isDarkMode={isDarkMode}
              />
            </div>
          </div>

          <Input
            label="E-mail"
            value={storeData.email}
            onChange={(value) =>
              setStoreData({ ...storeData, email: value })
            }
            isDarkMode={isDarkMode}
            error={errors.email}
          />

          <button
            type="submit"
            className="flex items-center gap-2 bg-yellow-500 hover:bg-yellow-600 text-black px-5 py-3 rounded-lg font-bold transition-all active:scale-95"
          >
            <Save className="w-5 h-5" />
            Salvar Configurações
          </button>
        </form>
      </div>

      <div className={cardClass}>
        <div
          className={`px-6 py-4 border-b ${
            isDarkMode ? "border-yellow-500/20" : "border-yellow-200"
          }`}
        >
          <h2
            className={`font-bold flex items-center gap-2 ${
              isDarkMode ? "text-yellow-400" : "text-gray-900"
            }`}
          >
            <Crown className="w-5 h-5 text-yellow-500" />
            Painel do Dono
          </h2>
        </div>

        <div className="p-6">
          <p
            className={`text-sm mb-4 ${
              isDarkMode ? "text-slate-400" : "text-slate-600"
            }`}
          >
            Acesse o painel administrativo remoto para acompanhar vendas,
            faturamento, estoque e alterar preços.
          </p>

          <button
            type="button"
            onClick={() => setActivePage("dono-login")}
            className="flex items-center gap-2 bg-yellow-500 hover:bg-yellow-600 text-black px-5 py-3 rounded-lg font-bold transition-all active:scale-95"
          >
            Abrir Painel do Dono
          </button>
        </div>
      </div>
    </div>
  );
}

function Input({ label, value, onChange, isDarkMode, error }) {
  return (
    <div>
      <label
        className={`block text-sm font-semibold mb-2 ${
          isDarkMode ? "text-yellow-400" : "text-gray-700"
        }`}
      >
        {label}
      </label>

      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className={`w-full px-4 py-3 border rounded-lg transition-all outline-none ${
          error
            ? "border-red-500 bg-red-50 text-red-900 placeholder:text-red-300"
            : isDarkMode
            ? "bg-slate-800 border-yellow-500/30 text-white focus:border-yellow-500"
            : "bg-white border-yellow-300 text-gray-900 focus:border-yellow-500"
        }`}
      />

      {error && <p className="text-red-500 text-xs mt-1 font-medium">{error}</p>}
    </div>
  );
}