
"use client";
import React, { useEffect, useState } from "react";
// Dark mode utility
const darkTheme = {
  main: "min-h-screen flex flex-col items-center justify-start p-8 bg-gradient-to-br from-[#232526] via-[#0f2027] to-[#434343]",
  card: "w-full max-w-2xl bg-[#23272f]/90 rounded-xl shadow-lg p-6 mt-2",
  title: "text-4xl font-extrabold mb-2 text-transparent bg-clip-text bg-gradient-to-r from-yellow-200 via-pink-300 to-purple-400 drop-shadow-lg",
  tableHead: "text-left p-2 bg-gradient-to-r from-gray-800 to-gray-700 text-yellow-200",
  tableRow: ["bg-[#23272f]/60", "bg-[#2c2f36]/60"],
  name: "p-2 font-semibold text-yellow-100",
  symbol: "p-2 font-mono text-blue-300",
  price: "p-2 text-right font-bold text-green-300"
};
const lightTheme = {
  main: "min-h-screen flex flex-col items-center justify-start p-8 bg-gradient-to-br from-[#0f2027] via-[#2c5364] to-[#f7971e]",
  card: "w-full max-w-2xl bg-white/80 rounded-xl shadow-lg p-6 mt-2",
  title: "text-4xl font-extrabold mb-2 text-transparent bg-clip-text bg-gradient-to-r from-yellow-400 via-pink-500 to-purple-600 drop-shadow-lg",
  tableHead: "text-left p-2 bg-gradient-to-r from-yellow-300 to-pink-300",
  tableRow: ["bg-white/60", "bg-yellow-50/60"],
  name: "p-2 font-semibold text-gray-800",
  symbol: "p-2 font-mono text-blue-600",
  price: "p-2 text-right font-bold text-green-700"
};

import { useAddress } from "@chopinframework/react";

interface CryptoPrice {
  id: string;
  name: string;
  symbol: string;
  price: number;
}

const fetchCryptoPrices = async (): Promise<CryptoPrice[]> => {
  const apiKey = "91721b55-75aa-47d8-8fa5-dbc49109ce2f";
  const url = "https://pro-api.coinmarketcap.com/v1/cryptocurrency/listings/latest?limit=10&convert=USD";
  const res = await fetch(url, {
    headers: {
      "X-CMC_PRO_API_KEY": apiKey,
      "Accept": "application/json"
    }
  });
  if (!res.ok) throw new Error("Failed to fetch crypto prices from CoinMarketCap");
  const data = await res.json();
  // Chuyển đổi dữ liệu về dạng CryptoPrice[]
  return data.data.map((item: any) => ({
    id: item.id.toString(),
    name: item.name,
    symbol: item.symbol,
    price: item.quote.USD.price
  }));
};

export default function CryptoDashboard() {
  const { address, isLoginError, isLoading, login, logout } = useAddress();
  const [prices, setPrices] = useState<CryptoPrice[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [darkMode, setDarkMode] = useState(false);
  const theme = darkMode ? darkTheme : lightTheme;

  useEffect(() => {
    fetchCryptoPrices()
      .then(setPrices)
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <main className={theme.main}>
      <button
        className="absolute top-4 right-4 px-3 py-1 rounded-full bg-black/30 hover:bg-black/60 text-xs text-white font-bold shadow-md z-10"
        onClick={() => setDarkMode((d) => !d)}
        aria-label="Chuyển dark mode"
      >
        {darkMode ? "🌙 Dark" : "☀️ Light"}
      </button>
      <div className="mb-6 flex flex-col items-center">
        <h1 className={theme.title}>Crypto Dashboard</h1>
        {address ? (
          <div className="flex flex-col items-center mb-2">
            <span className="text-green-300 text-sm mb-1 font-semibold">Đã đăng nhập: <span className="font-mono text-yellow-200">{address}</span></span>
            <button
              className="px-4 py-1 rounded bg-gradient-to-r from-pink-500 to-yellow-400 hover:from-yellow-400 hover:to-pink-500 text-xs text-white font-bold shadow-md"
              onClick={() => logout()}
              disabled={isLoading}
            >Đăng xuất</button>
          </div>
        ) : (
          <button
            className="px-4 py-1 rounded bg-gradient-to-r from-green-400 to-blue-500 hover:from-blue-500 hover:to-green-400 text-xs text-white font-bold shadow-md"
            onClick={() => login()}
            disabled={isLoading}
          >Đăng nhập với Chopin</button>
        )}
        {isLoginError && <span className="text-red-400 text-xs mt-1 font-semibold">Lỗi đăng nhập, vui lòng thử lại!</span>}
      </div>
      <div className={theme.card}>
        <h2 className="text-2xl font-bold mb-4 text-purple-700 drop-shadow">Bảng giá Crypto</h2>
        {loading ? (
          <div className={darkMode ? "text-blue-200 font-semibold animate-pulse" : "text-blue-700 font-semibold animate-pulse"}>Đang tải dữ liệu...</div>
        ) : error ? (
          <div className={darkMode ? "text-red-400 font-semibold" : "text-red-600 font-semibold"}>Lỗi: {error}</div>
        ) : (
          <table className="w-full border-separate border-spacing-y-2">
            <thead>
              <tr>
                <th className={theme.tableHead + " rounded-tl-lg"}>Tên</th>
                <th className={theme.tableHead}>Ký hiệu</th>
                <th className={theme.tableHead + " rounded-tr-lg"}>Giá (USD)</th>
              </tr>
            </thead>
            <tbody>
              {prices.map((coin, idx) => (
                <tr key={coin.id} className={theme.tableRow[idx % 2]}>
                  <td className={theme.name}>{coin.name}</td>
                  <td className={theme.symbol}>{coin.symbol}</td>
                  <td className={theme.price}>{coin.price.toLocaleString(undefined, {maximumFractionDigits: 2})}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </main>
  );
}
