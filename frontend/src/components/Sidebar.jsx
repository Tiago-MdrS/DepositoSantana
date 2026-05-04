import React from 'react';
import logo from '../../assets/dep.png';

import {
  DollarSign,
  Package,
  BarChart3,
  FileText,
  Settings,
} from "lucide-react";

export function Sidebar({ activePage, setActivePage }) {
  const menuItems = [
    { id: 'sales', label: 'Vendas', icon: DollarSign },
    { id: 'inventory', label: 'Estoque', icon: Package },
    { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
    { id: 'reports', label: 'Relatórios', icon: FileText },
    { id: 'settings', label: 'Configurações', icon: Settings },
  ];

  return (
    <div className="w-64 h-screen flex flex-col border-r border-yellow-500 bg-yellow-400 shadow-lg">

      {/* Logo */}
      <div className="p-6 border-b border-yellow-500">
        <div className="flex items-center gap-3">
          
          {/* LOGO */}
          <div className="w-12 h-12 rounded-xl overflow-hidden shadow-md">
            <img
              src={logo}
              alt="Deposito Logo"
              className="w-full h-full object-cover"
            />
          </div>

          <div>
            <h1 className="font-display font-bold text-lg text-black">
              Depósito
            </h1>
            <p className="text-xs text-black/70 font-medium">
              Santana
            </p>
          </div>

        </div>
      </div>

      {/* Menu */}
      <nav className="flex-1 p-4 space-y-2">
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activePage === item.id;

          return (
            <button
              key={item.id}
              onClick={() => setActivePage(item.id)}
              className={`group relative w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${
                isActive
                  ? 'bg-black text-yellow-400 shadow-md'
                  : 'text-black hover:bg-black/10'
              }`}
            >
              {isActive && (
                <div className="absolute left-0 top-2 bottom-2 w-1 rounded-r-full bg-black" />
              )}

              <Icon
                className={`w-5 h-5 transition-all ${
                  isActive ? 'text-yellow-400' : 'text-black group-hover:scale-110'
                }`}
              />

              <span className="font-medium text-sm">
                {item.label}
              </span>

              {isActive && (
                <div className="ml-auto w-2 h-2 rounded-full bg-yellow-400 animate-pulse" />
              )}
            </button>
          );
        })}
      </nav>

    </div>
  );
}