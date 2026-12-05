import { useEffect, useState } from 'react';

export interface MarketQuotesState {
  usdBrl: number;
  usdChangePct: number;
  goldOzUsd: number;
  goldGramUsd: number;
  goldGramBrl: number;
  goldContractKgBrl: number;
  goldContractKgUsd: number;
  silverGramBrl: number;
  bronzeKgBrl: number;
  bondeUsdRef: number;
  updatedLabel: string;
  isLive: boolean;
}

const DEFAULT_QUOTES: MarketQuotesState = {
  usdBrl: 5.82,
  usdChangePct: 0.42,
  goldOzUsd: 2652.4,
  goldGramUsd: 2652.4 / 31.1035,
  goldGramBrl: (2652.4 / 31.1035) * 5.82,
  goldContractKgBrl: (2652.4 / 31.1035) * 5.82 * 1000,
  goldContractKgUsd: (2652.4 / 31.1035) * 1000,
  silverGramBrl: (31.35 / 31.1035) * 5.82,
  bronzeKgBrl: 64.8,
  bondeUsdRef: 1000000,
  updatedLabel: 'Mercado · Brasil/USA',
  isLive: false,
};

export function useMarketQuotes(): MarketQuotesState {
  const [quotes, setQuotes] = useState<MarketQuotesState>(DEFAULT_QUOTES);

  useEffect(() => {
    let active = true;

    async function fetchQuotes() {
      let nextUsd = DEFAULT_QUOTES.usdBrl;
      let nextUsdPct = DEFAULT_QUOTES.usdChangePct;
      let nextGoldOzUsd = DEFAULT_QUOTES.goldOzUsd;
      let nextSilverOzUsd = 31.35;
      let anyLive = false;

      const controller = new AbortController();
      const timeoutId = window.setTimeout(() => controller.abort(), 4500);

      try {
        const fxRes = await fetch(
          'https://economia.awesomeapi.com.br/json/last/USD-BRL',
          { signal: controller.signal }
        );
        if (fxRes.ok) {
          const fxJson = (await fxRes.json()) as {
            USDBRL?: { bid?: string; pctChange?: string };
          };
          const bid = Number(fxJson.USDBRL?.bid);
          const pct = Number(fxJson.USDBRL?.pctChange);
          if (Number.isFinite(bid) && bid > 1) {
            nextUsd = bid;
            anyLive = true;
          }
          if (Number.isFinite(pct)) {
            nextUsdPct = pct;
          }
        }
      } catch {
        // Fallback reference rate remains active
      }

      try {
        const [xauRes, xagRes] = await Promise.all([
          fetch('https://api.gold-api.com/price/XAU', { signal: controller.signal }),
          fetch('https://api.gold-api.com/price/XAG', { signal: controller.signal }),
        ]);
        if (xauRes.ok) {
          const xauJson = (await xauRes.json()) as { price?: number };
          if (Number.isFinite(xauJson.price) && (xauJson.price || 0) > 500) {
            nextGoldOzUsd = xauJson.price as number;
            anyLive = true;
          }
        }
        if (xagRes.ok) {
          const xagJson = (await xagRes.json()) as { price?: number };
          if (Number.isFinite(xagJson.price) && (xagJson.price || 0) > 5) {
            nextSilverOzUsd = xagJson.price as number;
          }
        }
      } catch {
        // Fallback spot metal reference remains active
      } finally {
        window.clearTimeout(timeoutId);
      }

      if (!active) return;

      const goldGramUsd = nextGoldOzUsd / 31.1035;
      const goldGramBrl = goldGramUsd * nextUsd;
      const silverGramBrl = (nextSilverOzUsd / 31.1035) * nextUsd;
      const nowTime = new Date().toLocaleTimeString('pt-BR', {
        hour: '2-digit',
        minute: '2-digit',
      });

      setQuotes({
        usdBrl: nextUsd,
        usdChangePct: nextUsdPct,
        goldOzUsd: nextGoldOzUsd,
        goldGramUsd,
        goldGramBrl,
        goldContractKgBrl: goldGramBrl * 1000,
        goldContractKgUsd: goldGramUsd * 1000,
        silverGramBrl,
        bronzeKgBrl: 64.8 * (nextUsd / 5.82),
        bondeUsdRef: 1000000,
        updatedLabel: anyLive ? `Ao vivo · ${nowTime}` : `Ref. BR/USA · ${nowTime}`,
        isLive: anyLive,
      });
    }

    fetchQuotes();
    const intervalId = window.setInterval(fetchQuotes, 90000);
    return () => {
      active = false;
      window.clearInterval(intervalId);
    };
  }, []);

  return quotes;
}
