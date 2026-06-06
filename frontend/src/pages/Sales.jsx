import React, { useEffect, useRef, useState } from 'react';
import {
  ScanBarcode,
  Trash2,
} from 'lucide-react';
import { useStore } from '../store';
import {
  getProducts,
  getSales,
  createSale,
  emitirNotaFiscal,
  consultarNotaFiscal,
  abrirPdfNota,
} from '../services/api';


export function Sales({ setActivePage }) {
  const { isDarkMode, addSaleFromBackend } = useStore();

  const barcodeRef = useRef(null);
  const dropdownRef = useRef(null);

  const [products, setProducts] = useState([]);
  const [salesToday, setSalesToday] = useState([]);
  const [barcodeInput, setBarcodeInput] = useState('');
  const [suggestions, setSuggestions] = useState([]);
  const [selectedSuggestionIndex, setSelectedSuggestionIndex] = useState(-1);
  const [cart, setCart] = useState([]);
  const [discount, setDiscount] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState('Dinheiro');
  const [clientName, setClientName] = useState('');

  async function loadData() {
    const productsData = await getProducts();
    const salesData = await getSales();

    setProducts(Array.isArray(productsData) ? productsData : []);
    setSalesToday(Array.isArray(salesData) ? salesData : []);
  }

  function focusBarcode() {
    setTimeout(() => {
      barcodeRef.current?.focus();
    }, 100);
  }

  useEffect(() => {
    loadData();
    focusBarcode();

    const handleClick = (e) => {
      const isInteractive =
        e.target.tagName === 'INPUT' ||
        e.target.tagName === 'SELECT' ||
        e.target.tagName === 'TEXTAREA' ||
        e.target.tagName === 'OPTION' ||
        e.target.closest('button');

      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setSuggestions([]);
        setSelectedSuggestionIndex(-1);
      }

      if (!isInteractive) {
        focusBarcode();
      }
    };

    window.addEventListener('click', handleClick);

    return () => window.removeEventListener('click', handleClick);
  }, []);

  useEffect(() => {
    function handleGlobalKeyDown(e) {
      const activeTag = document.activeElement?.tagName;

      if (e.key === 'F2') {
        e.preventDefault();

        if (setActivePage) {
          setActivePage('inventory');
          return;
        }

        focusBarcode();
      }

      if (e.key === 'Escape') {
        e.preventDefault();

        if (suggestions.length > 0) {
          setSuggestions([]);
          setSelectedSuggestionIndex(-1);
          focusBarcode();
          return;
        }

        if (cart.length > 0) {
          const confirmar = confirm('Cancelar a compra atual?');
          if (confirmar) clearSale();
          return;
        }

        focusBarcode();
      }

      if (e.key === 'Enter') {
        const isTyping =
          activeTag === 'INPUT' ||
          activeTag === 'SELECT' ||
          activeTag === 'TEXTAREA';

        if (!isTyping && cart.length > 0) {
          e.preventDefault();
          finalizeSale();
        }
      }
    }

    window.addEventListener('keydown', handleGlobalKeyDown);

    return () => window.removeEventListener('keydown', handleGlobalKeyDown);
  }, [suggestions, selectedSuggestionIndex, cart, discount, paymentMethod, clientName]);

  function getName(p) {
    return p.name || p.nome || 'Produto';
  }

  function getPrice(p) {
    return Number(p.price || p.preco_venda || 0);
  }

  function getStock(p) {
    return Number(p.quantity || p.quantidade || 0);
  }

  function getBarcode(p) {
    return p.barcode || p.codigo_barras || '';
  }

  function formatMoney(v) {
    return Number(v || 0).toLocaleString('pt-BR', {
      style: 'currency',
      currency: 'BRL',
    });
  }

  function beepSuccess() {
    new Audio('/beep.mp3').play().catch(() => {});
  }

  function beepError() {
    new Audio('/error.mp3').play().catch(() => {});
  }

  function notifyError(message) {
    alert(message);
  }

  function notifySuccess(message) {
    alert(message);
  }

  const subtotal = cart.reduce((acc, i) => acc + i.price * i.quantity, 0);
  const discountValue = subtotal * (Number(discount || 0) / 100);
  const total = Math.max(subtotal - discountValue, 0);

  function addToCart(product) {
    const stock = getStock(product);

    if (stock <= 0) {
      beepError();
      notifyError('Sem estoque');
      focusBarcode();
      return;
    }

    setCart((prev) => {
      const exists = prev.find((i) => i.id === product.id);

      if (exists) {
        if (exists.quantity + 1 > stock) {
          beepError();
          return prev;
        }

        return prev.map((i) =>
          i.id === product.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      }

      return [
        {
          id: product.id,
          name: getName(product),
          price: getPrice(product),
          quantity: 1,
          stock,
          barcode: getBarcode(product),
        },
        ...prev,
      ];
    });
  }

  function handleInputChange(value) {
    setBarcodeInput(value);
    setSelectedSuggestionIndex(-1);

    const v = value.toLowerCase().trim();

    if (!v) {
      setSuggestions([]);
      return;
    }

    const isBarcode = /^\d{4,}$/.test(v);

    if (isBarcode) {
      setSuggestions([]);
      return;
    }

    const matched = products.filter((p) =>
      getName(p).toLowerCase().includes(v)
    );

    setSuggestions(matched.slice(0, 10));
  }

  function handleSearch(value) {
    const v = value.toLowerCase().trim();

    if (!v) return;

    setSuggestions([]);
    setSelectedSuggestionIndex(-1);

    const byBarcode = products.find((p) => String(getBarcode(p)).toLowerCase() === v);

    if (byBarcode) {
      addToCart(byBarcode);
      beepSuccess();
      setBarcodeInput('');
      focusBarcode();
      return;
    }

    const matched = products.filter((p) =>
      getName(p).toLowerCase().includes(v)
    );

    if (matched.length === 1) {
      addToCart(matched[0]);
      beepSuccess();
      setBarcodeInput('');
      focusBarcode();
      return;
    }

    if (matched.length > 1) {
      setSuggestions(matched.slice(0, 10));
      return;
    }

    beepError();
    focusBarcode();
  }

  function selectSuggestion(product) {
    addToCart(product);
    beepSuccess();
    setBarcodeInput('');
    setSuggestions([]);
    setSelectedSuggestionIndex(-1);
    focusBarcode();
  }

  function handleKeyDown(e) {
    if (!suggestions.length) {
      if (e.key === 'Enter') {
        e.preventDefault();
        handleSearch(barcodeInput);
      }

      if (e.key === 'Escape') {
        e.preventDefault();
        setBarcodeInput('');
        focusBarcode();
      }

      return;
    }

    if (e.key === 'ArrowDown') {
      e.preventDefault();

      setSelectedSuggestionIndex((prev) =>
        prev < suggestions.length - 1 ? prev + 1 : 0
      );
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();

      setSelectedSuggestionIndex((prev) =>
        prev > 0 ? prev - 1 : suggestions.length - 1
      );
    } else if (e.key === 'Enter') {
      e.preventDefault();

      if (selectedSuggestionIndex >= 0) {
        selectSuggestion(suggestions[selectedSuggestionIndex]);
      } else {
        handleSearch(barcodeInput);
      }
    } else if (e.key === 'Escape') {
      e.preventDefault();

      setSuggestions([]);
      setSelectedSuggestionIndex(-1);
      focusBarcode();
    }
  }

  function updateQuantity(id, q) {
    const quantity = Math.max(1, Number(q || 1));

    setCart((prev) =>
      prev.map((i) =>
        i.id === id
          ? { ...i, quantity: Math.min(quantity, i.stock) }
          : i
      )
    );
  }

  function removeItem(id) {
    setCart((prev) => prev.filter((i) => i.id !== id));
    focusBarcode();
  }

  function clearSale() {
    setCart([]);
    setDiscount(0);
    setClientName('');
    setBarcodeInput('');
    setSuggestions([]);
    setSelectedSuggestionIndex(-1);
    focusBarcode();
  }

  async function finalizeSale() {
  if (!cart.length) {
    notifyError('Carrinho vazio');
    focusBarcode();
    return;
  }

  try {
    const result = await createSale({
      cliente: clientName || 'Cliente não informado',
      subtotal,
      desconto: discountValue,
      total,
      forma_pagamento: paymentMethod,
      valor_recebido: total,
      itens: cart.map((item) => ({
        produto_id: Number(item.id),
        quantidade: Number(item.quantity),
      })),
    });

    const vendaId = result?.venda?.id || result?.id;

    if (!vendaId) {
      throw new Error('Venda criada, mas o ID da venda não foi retornado.');
    }

    cart.forEach((item) => {
      addSaleFromBackend({
        id: `${vendaId}-${item.id}`,
        productId: item.id,
        productName: item.name,
        quantity: item.quantity,
        value: item.price * item.quantity,
        date: new Date().toISOString(),
      });
    });

    let nota = null;

    try {
      nota = await emitirNotaFiscal(vendaId);

      if (nota?.erro) {
        notifyError(
          'Venda finalizada, mas houve erro ao emitir a nota: ' + nota.erro
        );
      } else {
        setTimeout(async () => {
          try {
            const notaAtualizada = await consultarNotaFiscal(vendaId);

            if (notaAtualizada?.status === 'autorizado') {
              abrirPdfNota(vendaId);
              abrirPdfNota(vendaId);
              notifySuccess('Venda finalizada e NFC-e emitida com sucesso!');
            } else {
              notifySuccess(
                'Venda finalizada. A nota ainda está processando: ' +
                  (notaAtualizada?.status || 'aguardando retorno')
              );
            }
          } catch (error) {
            notifyError(
              'Venda finalizada, mas não foi possível consultar a nota: ' +
                error.message
            );
          }
        }, 3000);
      }
    } catch (error) {
      notifyError(
        'Venda finalizada, mas houve erro ao emitir a nota: ' + error.message
      );
    }

    await loadData();
    clearSale();
    focusBarcode();
  } catch (error) {
    console.error(error);
    notifyError(error.message || 'Erro ao finalizar venda');
    focusBarcode();
  }
}
  const panel = isDarkMode
    ? 'bg-slate-800 border-yellow-700/40'
    : 'bg-white border-yellow-400';

  const input = isDarkMode
    ? 'bg-slate-700 text-white border-slate-600'
    : 'bg-white border-yellow-400 text-black';

  return (
    <div className="space-y-5">
      <div className="flex justify-between items-center">
        <h1
          className={`text-3xl font-display font-bold ${
            isDarkMode ? 'text-white' : 'text-black'
          }`}
        >
          Caixa
        </h1>

        <div className={`text-xs ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
          F2 cadastrar produto · Enter buscar/finalizar · Esc cancelar
        </div>
      </div>

      <div className={`${panel} border rounded-xl p-5`}>
        <div className="flex gap-3 items-center" ref={dropdownRef}>
          <ScanBarcode className="text-black shrink-0" />

          <div className="relative w-full">
            <input
              ref={barcodeRef}
              value={barcodeInput}
              onChange={(e) => handleInputChange(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Bipe o código de barras ou digite o nome do produto"
              className={`w-full px-4 py-3 rounded-xl border ${input}`}
              autoComplete="off"
            />

            {suggestions.length > 0 && (
              <div
                className={`absolute top-full left-0 right-0 mt-1 rounded-xl border shadow-2xl z-50 overflow-hidden ${
                  isDarkMode
                    ? 'bg-slate-800 border-slate-600'
                    : 'bg-white border-yellow-300'
                }`}
              >
                <div
                  className={`px-4 py-2 text-xs font-semibold uppercase tracking-wider border-b ${
                    isDarkMode
                      ? 'text-slate-400 border-slate-700 bg-slate-900/60'
                      : 'text-slate-500 border-yellow-300 bg-yellow-100'
                  }`}
                >
                  {suggestions.length} produto(s) — ↑↓ navegar · Enter selecionar · Esc fechar
                </div>

                {suggestions.map((product, index) => {
                  const stock = getStock(product);
                  const isSelected = index === selectedSuggestionIndex;
                  const outOfStock = stock <= 0;
                  const lowStock = !outOfStock && stock <= 5;

                  return (
                    <button
                      key={product.id}
                      type="button"
                      onClick={() => !outOfStock && selectSuggestion(product)}
                      className={`w-full flex items-center justify-between px-4 py-3 text-left transition-colors border-b last:border-0 ${
                        isDarkMode ? 'border-slate-700' : 'border-yellow-300'
                      } ${
                        outOfStock
                          ? 'opacity-40 cursor-not-allowed'
                          : isSelected
                          ? 'bg-yellow-400 text-black'
                          : isDarkMode
                          ? 'hover:bg-slate-700 text-white'
                          : 'hover:bg-yellow-100 text-gray-900'
                      }`}
                    >
                      <div className="flex flex-col min-w-0">
                        <span className="font-semibold text-sm truncate">
                          {getName(product)}
                        </span>

                        <span
                          className={`text-xs mt-0.5 truncate ${
                            isSelected
                              ? 'text-black'
                              : isDarkMode
                              ? 'text-slate-400'
                              : 'text-slate-400'
                          }`}
                        >
                          {[
                            product.category || product.categoria,
                            product.color || product.cor,
                          ]
                            .filter(Boolean)
                            .join(' · ')}
                        </span>
                      </div>

                      <div className="flex items-center gap-3 shrink-0 ml-4">
                        <span
                          className={`font-bold text-sm ${
                            isSelected ? 'text-black' : 'text-yellow-600'
                          }`}
                        >
                          {formatMoney(getPrice(product))}
                        </span>

                        <span
                          className={`text-xs px-2 py-0.5 rounded-full font-semibold whitespace-nowrap ${
                            outOfStock
                              ? 'bg-red-100 text-red-600'
                              : lowStock
                              ? 'bg-yellow-100 text-yellow-700'
                              : isSelected
                              ? 'bg-black/10 text-black'
                              : 'bg-emerald-100 text-emerald-700'
                          }`}
                        >
                          {outOfStock ? 'Sem estoque' : `${stock} un.`}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-[1fr_380px] gap-5">
        <div className={`${panel} border rounded-xl overflow-hidden`}>
          <div className="bg-yellow-400 text-black px-5 py-3 font-bold flex justify-between">
            <span>Itens</span>
            <span>{cart.length}</span>
          </div>

          {!cart.length ? (
            <div className="p-10 text-center text-gray-400">
              Carrinho vazio
            </div>
          ) : (
            <table className="w-full">
              <thead className="bg-yellow-100">
                <tr>
                  <th className="p-3 text-left text-black">Produto</th>
                  <th className="text-black">Qtd</th>
                  <th className="text-black">Preço</th>
                  <th className="text-black">Total</th>
                  <th></th>
                </tr>
              </thead>

              <tbody>
                {cart.map((i) => (
                  <tr
                    key={i.id}
                    className={`border-b ${
                      isDarkMode ? 'border-slate-700 text-white' : 'text-black'
                    }`}
                  >
                    <td className="p-3">{i.name}</td>

                    <td>
                      <input
                        type="number"
                        value={i.quantity}
                        min={1}
                        max={i.stock}
                        onChange={(e) => updateQuantity(i.id, e.target.value)}
                        onBlur={focusBarcode}
                        className="w-16 text-center border rounded text-black"
                      />
                    </td>

                    <td>{formatMoney(i.price)}</td>
                    <td>{formatMoney(i.price * i.quantity)}</td>

                    <td>
                      <button type="button" onClick={() => removeItem(i.id)}>
                        <Trash2 className="text-red-500" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        <div className={`${panel} border rounded-xl p-5 space-y-4`}>
          <div className={`flex justify-between ${isDarkMode ? 'text-white' : 'text-black'}`}>
            <span>Subtotal</span>
            <strong>{formatMoney(subtotal)}</strong>
          </div>

          <div className="flex items-center gap-2">
            <input
              type="number"
              placeholder="Desconto (%)"
              value={discount}
              min={0}
              max={100}
              onChange={(e) => setDiscount(e.target.value)}
              onBlur={focusBarcode}
              className={`w-full px-3 py-2 border rounded ${input}`}
            />

            <span className={`text-lg font-bold ${isDarkMode ? 'text-white' : 'text-black'}`}>
              %
            </span>
          </div>

          {discount > 0 && (
            <div className="flex justify-between text-sm text-red-500">
              <span>Desconto ({discount}%)</span>
              <span>- {formatMoney(subtotal * (discount / 100))}</span>
            </div>
          )}

          <div className="bg-yellow-400 text-black p-5 rounded-xl text-center">
            <h2 className="text-3xl font-bold">{formatMoney(total)}</h2>
          </div>

          <select
            value={paymentMethod}
            onChange={(e) => setPaymentMethod(e.target.value)}
            onBlur={focusBarcode}
            className={`w-full px-3 py-2 border rounded ${input}`}
          >
            <option>Dinheiro</option>
            <option>Pix</option>
            <option>Cartão</option>
          </select>

          <button
            type="button"
            onClick={() => {
              if (!cart.length) return;
              if (confirm('Cancelar a compra atual?')) clearSale();
            }}
            className={`w-full py-3 rounded-xl font-bold border transition ${
              isDarkMode
                ? 'border-slate-600 text-slate-300 hover:bg-slate-700'
                : 'border-gray-300 text-gray-600 hover:bg-gray-100'
            }`}
          >
            Cancelar Compra
          </button>

          <button
            type="button"
            onClick={finalizeSale}
            className="w-full py-3 bg-yellow-400 text-black rounded-xl font-bold"
          >
            Finalizar Venda
          </button>
        </div>
      </div>
    </div>
  );
}