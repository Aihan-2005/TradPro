

"use client";

import { useEffect, useRef, useState, useCallback } from "react";
import {
  ChartingLibraryWidgetOptions,
  IBasicDataFeed,
  LibrarySymbolInfo,
  ResolutionString,
  ThemeName,
  widget as TradingViewWidget,
} from "@/public/static/charting_library";
import { IOhlcvData } from "@/types/datafeed.type";
import { getDataFeed } from "@/services/http/token.http";
import { usePathname } from "next/navigation";
import CompareModal from "./CompareModal";

interface Props {
  chartOptions: Partial<ChartingLibraryWidgetOptions>;
  ohlcvData: IOhlcvData[];
  className?: string;
  tokenDescription: string;
  tokenExchange: string;
  theme: "dark" | "light";
  tokenAddress: string;
  network: string;
}

export function encodeCompareSymbol(
  network: string,
  pairAddress: string,
  name: string,
  sym: string
): string {
  const payload = JSON.stringify({ network, pairAddress, name, sym });
  const encoded = btoa(unescape(encodeURIComponent(payload)));
  return `CMP_${encoded}`;
}

export function decodeCompareSymbol(ticker: string): {
  network: string;
  pairAddress: string;
  name: string;
  symbol: string;
} | null {
  if (!ticker || !ticker.startsWith("CMP_")) return null;
  try {
    const encoded = ticker.slice(4);
    const payload = decodeURIComponent(escape(atob(encoded)));
    const parsed = JSON.parse(payload);
    return {
      network: parsed.network,
      pairAddress: parsed.pairAddress,
      name: parsed.name,
      symbol: parsed.sym,
    };
  } catch (e) {
    console.warn("[decodeCompareSymbol] decode failed:", ticker, e);
    return null;
  }
}

const RESOLUTION_MAP: Record<string, { timeframe: string; aggregate: number }> =
  {
    "1":    { timeframe: "minute", aggregate: 1  },
    "5":    { timeframe: "minute", aggregate: 5  },
    "10":   { timeframe: "minute", aggregate: 10 },
    "15":   { timeframe: "minute", aggregate: 15 },
    "30":   { timeframe: "minute", aggregate: 30 },
    "60":   { timeframe: "hour",   aggregate: 1  },
    "240":  { timeframe: "hour",   aggregate: 4  },
    "480":  { timeframe: "hour",   aggregate: 8  },
    "720":  { timeframe: "hour",   aggregate: 12 },
    "1440": { timeframe: "day",    aggregate: 1  },
    D:      { timeframe: "day",    aggregate: 1  },
    "3D":   { timeframe: "day",    aggregate: 3  },
    W:      { timeframe: "week",   aggregate: 1  },
    M:      { timeframe: "month",  aggregate: 1  },
  };

export function formatPrice(price: number): string {
  if (price === 0) return "0";
  const abs = Math.abs(price);
  if (abs >= 1000) return price.toLocaleString("en-US", { maximumFractionDigits: 2 });
  if (abs >= 1)         return price.toFixed(2);
  if (abs >= 0.01)      return price.toFixed(4);
  if (abs >= 0.0001)    return price.toFixed(6);
  if (abs >= 0.000001)  return price.toFixed(8);
  const str = abs.toFixed(20);
  const match = str.match(/^0\.(0+)/);
  const leadingZeros = match ? match[1].length : 0;
  return price.toFixed(Math.min(leadingZeros + 4, 20));
}

export function getPriceScale(price: number): number {
  if (!price || price === 0) return 100;
  const abs = Math.abs(price);
  if (abs >= 1)         return 100;
  if (abs >= 0.01)      return 10_000;
  if (abs >= 0.0001)    return 1_000_000;
  if (abs >= 0.000001)  return 100_000_000;
  const str = abs.toFixed(20);
  const match = str.match(/^0\.(0+)/);
  const leadingZeros = match ? match[1].length : 0;
  return Math.pow(10, leadingZeros + 4);
}

const SUPPORTED_RESOLUTIONS = [
  "1","5","10","15","30",
  "60","240","480","720","1440",
  "D","3D","W","M",
] as ResolutionString[];

function baseSymbolInfo(): Partial<LibrarySymbolInfo> {
  return {
    session: "24x7",
    timezone: "Etc/UTC",
    minmov: 1,
    has_intraday: true,
    has_daily: true,
    has_weekly_and_monthly: true,
    has_empty_bars: false,
    supported_resolutions: SUPPORTED_RESOLUTIONS,
    volume_precision: 2,
    format: "price",
    type: "crypto",
    data_status: "endofday",
  };
}

let globalIntervalId: ReturnType<typeof setInterval> | null = null;

const MyTradingView = ({
  chartOptions,
  ohlcvData,
  theme,
  tokenDescription,
  tokenExchange,
}: Props) => {
  const chartContainerRef = useRef<HTMLDivElement>(null);
  const [chartIsReady, setChartIsReady] = useState(false);
  const [isCompareModalOpen, setIsCompareModalOpen] = useState(false);

  const ohlcvDataRef = useRef<IOhlcvData[]>(ohlcvData);
  const myWidget = useRef<InstanceType<typeof TradingViewWidget> | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    ohlcvDataRef.current = ohlcvData;
  }, [ohlcvData]);

  const buildDataFeed = useCallback((): IBasicDataFeed => {
    return {

      onReady: (callback) => {
        setTimeout(() =>
          callback({
            supported_resolutions: SUPPORTED_RESOLUTIONS,
            supports_marks: false,
            supports_timescale_marks: false,
            supports_time: true,
            exchanges: [],
            symbols_types: [],
          }),
        0);
      },

      searchSymbols: (userInput, _exchange, _symbolType, onResult) => {
        if (userInput && userInput.startsWith("CMP_")) {
          onResult([{
            symbol: userInput,
            full_name: userInput,
            description: "Compare Token",
            exchange: "CRYPTO",
            ticker: userInput,
            type: "crypto",
          }]);
        } else {
          onResult([]);
        }
      },

      resolveSymbol: (symbolName, onResolved, onError) => {
        try {
          const decoded = decodeCompareSymbol(symbolName);
          const currentData = ohlcvDataRef.current;
          const firstValidPrice =
            currentData.find((d) => d.close > 0)?.close ?? 1;

          if (decoded) {
            console.log("[resolveSymbol] Compare token:", decoded);
            setTimeout(() => {
              onResolved({
                ...baseSymbolInfo(),
                ticker: symbolName,
                name: decoded.symbol,
                description: decoded.name,
                exchange: decoded.network.toUpperCase(),
                listed_exchange: decoded.network.toUpperCase(),
                pricescale: 100,
              } as LibrarySymbolInfo);
            }, 0);

          } else {
            const ps = getPriceScale(firstValidPrice);
            console.log("[resolveSymbol] Main token, pricescale:", ps);
            setTimeout(() => {
              onResolved({
                ...baseSymbolInfo(),
                ticker: symbolName,
                name: symbolName,
                description: tokenDescription,
                exchange: tokenExchange,
                listed_exchange: tokenExchange,
                pricescale: ps,
              } as LibrarySymbolInfo);
            }, 0);
          }
        } catch (e) {
          console.error("[resolveSymbol error]", e);
          onError(String(e));
        }
      },

      getBars: async (symbolInfo, resolution, periodParams, onResult, onError) => {
        try {
          const ticker: string = symbolInfo.ticker ?? symbolInfo.name ?? "";
          const decoded = decodeCompareSymbol(ticker);

          if (decoded) {
            console.log("[getBars] Compare:", decoded.network, decoded.pairAddress, resolution);
            const apiConf = RESOLUTION_MAP[resolution] ?? { timeframe: "day", aggregate: 1 };

            const res = await getDataFeed({
              params: {
                network: decoded.network,
                contractAddress: decoded.pairAddress,
                timeframe: apiConf.timeframe,
                aggregate: apiConf.aggregate,
                before_timestamp: periodParams.to,
              },
            });

            const list: number[][] = res?.data?.attributes?.ohlcv_list ?? [];
            console.log("[getBars] Compare API returned", list.length, "bars");

            if (list.length === 0) {
              onResult([], { noData: true });
              return;
            }

            const bars = list
              .map(([ts, o, h, l, c, v]) => ({
                time:   ts * 1000,
                open:   o ?? 0,
                high:   h ?? 0,
                low:    l ?? 0,
                close:  c ?? 0,
                volume: v ?? 0,
              }))
              .filter((b) => b.open > 0)
              .sort((a, b) => a.time - b.time);

            onResult(bars, { noData: bars.length === 0 });
            return;
          }

          const currentData = ohlcvDataRef.current;
          const fromMs = periodParams.from * 1000;
          const toMs   = periodParams.to   * 1000;

          const bars = currentData
            .filter((bar) => {
              const t = bar.time * 1000;
              return t >= fromMs && t <= toMs && bar.open > 0;
            })
            .map((bar) => ({
              time:   bar.time * 1000,
              open:   bar.open,
              high:   bar.high,
              low:    bar.low,
              close:  bar.close,
              volume: bar.volume ?? 0,
            }))
            .sort((a, b) => a.time - b.time);

          console.log(
            "[getBars] Main bars:", bars.length,
            "from", new Date(fromMs).toISOString(),
            "to",   new Date(toMs).toISOString()
          );
          onResult(bars, { noData: bars.length === 0 });

        } catch (e) {
          console.error("[getBars error]", e);
          onError(String(e));
        }
      },

      subscribeBars: (_symbolInfo, _resolution, onRealtimeCallback) => {
        if (globalIntervalId) clearInterval(globalIntervalId);

        globalIntervalId = setInterval(() => {
          const currentData = ohlcvDataRef.current;
          if (!currentData.length) return;
          const last = currentData[currentData.length - 1];
          if (last) {
            onRealtimeCallback({
              time:   last.time * 1000,
              open:   last.open,
              high:   last.high,
              low:    last.low,
              close:  last.close,
              volume: last.volume ?? 0,
            });
          }
        }, 15_000);
      },

      unsubscribeBars: () => {
        if (globalIntervalId) {
          clearInterval(globalIntervalId);
          globalIntervalId = null;
        }
      },
    };
  }, [tokenDescription, tokenExchange]);

  useEffect(() => {
    if (!chartContainerRef.current) return;
    if (typeof window === "undefined") return;

    const widgetOptions: ChartingLibraryWidgetOptions = {
      symbol: chartOptions.symbol || "TOKEN/USD",
      datafeed: buildDataFeed(),
      interval: (chartOptions.interval as ResolutionString) || ("240" as ResolutionString),
      container: chartContainerRef.current,
      library_path: chartOptions.library_path ?? "/static/charting_library/",
      locale: "en",
      debug: true,

      disabled_features: [
        "use_localstorage_for_settings",
        "header_saveload",
        "header_undo_redo",
        "header_screenshot",
        "header_compare",
        "display_market_status",
      ],
      enabled_features: [
        "study_templates",
        "compare_symbol",
        "remove_library_container_border",
      ],

      fullscreen: chartOptions.fullscreen ?? false,
      autosize: chartOptions.autosize ?? true,
      timezone: "Etc/UTC",

      theme: (theme === "dark" ? "dark" : "light") as ThemeName,

      time_frames: chartOptions.time_frames,

      overrides: {
        "paneProperties.background":
          theme === "dark" ? "#0d0d1a" : "#ffffff",
        "paneProperties.backgroundType": "solid",
      },

      custom_formatters: {
        priceFormatterFactory: (
          _symbolInfo: LibrarySymbolInfo | null,
          _minTick: number
        ) => ({
          format: (price: number): string => formatPrice(price),
        }),
      },
    } as unknown as ChartingLibraryWidgetOptions;

    myWidget.current = new TradingViewWidget(widgetOptions);

    myWidget.current.onChartReady(() => {
      console.log("Chart is ready");
      setChartIsReady(true);
    });

    return () => {
      if (globalIntervalId) { clearInterval(globalIntervalId); globalIntervalId = null; }
      try { myWidget.current?.remove(); } catch (_) {}
      myWidget.current = null;
      setChartIsReady(false);
    };
  }, [pathname]);

  useEffect(() => {
    if (!chartIsReady || !myWidget.current) return;
    try {
      myWidget.current.changeTheme(
        (theme === "dark" ? "dark" : "light") as ThemeName
      );
      myWidget.current.applyOverrides({
        "paneProperties.background": theme === "dark" ? "#0d0d1a" : "#ffffff",
      });
    } catch (e) { console.warn("[theme change error]", e); }
  }, [theme, chartIsReady]);

  useEffect(() => {
    if (!chartIsReady || !myWidget.current) return;
    try {
      myWidget.current.activeChart().resetData();
    } catch (e) { console.warn("[resetData error]", e); }
  }, [ohlcvData, chartIsReady]);

  const handleCompareSelect = useCallback(
    (network: string, pairAddress: string, name: string, sym: string) => {
      if (!chartIsReady || !myWidget.current) return;

      try {
        const symbolId = encodeCompareSymbol(network, pairAddress, name, sym);
        console.log("[handleCompareSelect] Adding compare:", symbolId);

        const chart = myWidget.current.activeChart();

        if (typeof (chart as any).compareSymbol === "function") {
          (chart as any).compareSymbol(symbolId, { chartType: "line" });
          console.log(" Used compareSymbol()");
        } else if (typeof chart.createStudy === "function") {
          chart.createStudy(
            "Compare",
            false,
            false,
            { symbol: symbolId },
            { "Plot.color": "#2962FF" }
          );
          console.log(" Used createStudy('Compare')");
        } else {
          console.error(" Neither compareSymbol nor createStudy available");
        }

      } catch (e) {
        console.error("[handleCompareSelect error]", e);
      }
    },
    [chartIsReady]
  );

  return (
    <div className="relative w-full h-full flex flex-col">

      <div className="absolute top-2 right-2 z-10">
        <button
          onClick={() => setIsCompareModalOpen(true)}
          disabled={!chartIsReady}
          className={[
            "flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all",
            chartIsReady
              ? "bg-blue-600 hover:bg-blue-500 text-white cursor-pointer shadow-lg"
              : "bg-zinc-800 text-zinc-500 cursor-not-allowed",
          ].join(" ")}
          aria-label="Compare token"
        >
          <svg
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth={2.5}
          >
            <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
          </svg>
          {chartIsReady ? "Compare" : "Loading…"}
        </button>
      </div>

      <div
        ref={chartContainerRef}
        className="TVChartContainer w-full h-full"
        style={{ minHeight: 500 }}
      />

      <CompareModal
        isOpen={isCompareModalOpen}
        onClose={() => setIsCompareModalOpen(false)}
        onSelect={handleCompareSelect}
      />
    </div>
  );
};

export default MyTradingView;
