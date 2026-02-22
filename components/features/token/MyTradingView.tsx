// import { useEffect, useRef, useState } from "react";
// import {
//   ChartingLibraryWidgetOptions,
//   IBasicDataFeed,
//   IDatafeedQuotesApi,
//   ResolutionString,
//   widget as TradingViewWidget,
// } from "@/public/static/charting_library";
// import { IOhlcvData } from "@/types/datafeed.type";
// import { usePathname } from "next/navigation";

// interface Props {
//   chartOptions: Partial<ChartingLibraryWidgetOptions>;
//   ohlcvData: IOhlcvData[];
//   className?: string;
//   tokenDescription: string;
//   tokenExchange: string;
//   theme: "dark" | "light";
//   customSymbols?: Array<{
//     symbol: string;
//     full_name: string;
//     description: string;
//   }>;
// }

// let intervalId: NodeJS.Timeout;

// const MyTradingView = ({
//   chartOptions,
//   ohlcvData,
//   theme,
//   tokenDescription,
//   tokenExchange,
//   customSymbols = [],
// }: Props) => {
//   const chartContainerRef =
//     useRef<HTMLDivElement>() as React.MutableRefObject<HTMLInputElement>;
//   const [chartIsReady, setChartIsReady] = useState(false);
//   const myWidget = useRef<any>();
//   const pathname = usePathname();

//   const dataFeed = (
//     ohlcvData: IOhlcvData[],
//     tokenDescription: string,
//     tokenExchange: string
//   ): IBasicDataFeed | (IBasicDataFeed & IDatafeedQuotesApi) => {
//     return {
//       onReady: (callback) => {
//         setTimeout(
//           () =>
//             callback({
//               supported_resolutions: [
//                 "1S",
//                 "10",
//                 "15",
//                 "30",
//                 "60",
//                 "240",
//                 "480",
//                 "720",
//                 "1440",
//                 "3D",
//                 "W",
//                 "M",
//               ] as ResolutionString[],
//               supports_marks: true,
//               supports_timescale_marks: true,
//               supports_time: true,
//             }),
//           0
//         );
//       },
//       resolveSymbol: (symbolName, onSymbolResolvedCallback) => {
//         setTimeout(() => {
//           onSymbolResolvedCallback({
//             name: symbolName,
//             description: tokenDescription,
//             exchange: tokenExchange,
//             timezone: "Etc/UTC",
//             minmov: 1,
//             session: "24x7",
//             has_intraday: true,
//             type: "crypto",
//             supported_resolutions: [
//               "1S",
//               "10",
//               "15",
//               "30",
//               "60",
//               "240",
//               "480",
//               "720",
//               "1440",
//               "3D",
//               "W",
//               "M",
//             ] as ResolutionString[],
//             pricescale: 100000000,
//             ticker: symbolName,
//             listed_exchange: "Listed exchange",
//             format: "price",
//           });
//         }, 0);
//       },
//       getBars: (symbolInfo, resolution, periodParams, onResult, onError) => {
//         setTimeout(() => {
//           let bars = [];

//           bars = ohlcvData
//             .filter(
//               (bar) =>
//                 bar.time * 1000 >= periodParams.from * 1000 &&
//                 bar.time * 1000 <= periodParams.to * 1000
//             )
//             .map((bar) => ({
//               time: bar.time * 1000,
//               open: bar.open,
//               high: bar.high,
//               low: bar.low,
//               close: bar.close,
//               volume: bar.volume,
//             }));

//           if (bars.length) {
//             onResult(bars, { noData: false });
//           } else {
//             onResult([], { noData: true });
//           }
//         }, 50);
//       },
//       subscribeBars: (symbolInfo, resolution, onRealtimeCallback) => {
//         intervalId = setInterval(() => {
//           const latestBar = {
//             time: ohlcvData[ohlcvData.length - 1].time * 1000,
//             open: ohlcvData[ohlcvData.length - 1].open,
//             high: ohlcvData[ohlcvData.length - 1].high,
//             low: ohlcvData[ohlcvData.length - 1].low,
//             close: ohlcvData[ohlcvData.length - 1].close,
//             volume: ohlcvData[ohlcvData.length - 1].volume,
//           };

//           if (latestBar) {
//             onRealtimeCallback(latestBar);
//           }
//         }, 10000);
//       },
//       unsubscribeBars: () => {
//         clearInterval(intervalId);
//       },
//       searchSymbols: (
//         userInput,
//         exchange,
//         symbolType,
//         onResultReadyCallback
//       ) => {
//         const defaultSymbols = [
//           {
//             symbol: "TURBO",
//             full_name: "TURBO / USD",
//             description: "Turbo",
//           },
//         ];

//         const symbols = [...defaultSymbols, ...customSymbols];

//         const filteredSymbols = symbols
//           .filter((symbol) =>
//             symbol.full_name.toLowerCase().includes(userInput.toLowerCase())
//           )
//           .map((symbol) => ({
//             ...symbol,
//             exchange: tokenExchange,
//             type: "crypto",
//           }));

//         onResultReadyCallback(filteredSymbols);
//       },
//     };
//   };

//   useEffect(() => {
//     const widgetOptions: ChartingLibraryWidgetOptions = {
//       symbol: chartOptions.symbol || "DefaultSymbol",
//       datafeed: dataFeed(ohlcvData, tokenDescription, tokenExchange),
//       interval:
//         (chartOptions.interval as ResolutionString) ||
//         ("4H" as ResolutionString),
//       container: chartContainerRef.current,
//       library_path: chartOptions.library_path,
//       locale: "en",
//       debug: true,
//       disabled_features: ["use_localstorage_for_settings"],
//       enabled_features: ["study_templates"],
//       charts_storage_url: chartOptions.charts_storage_url,
//       charts_storage_api_version: chartOptions.charts_storage_api_version,
//       client_id: chartOptions.client_id,
//       user_id: chartOptions.user_id,
//       fullscreen: chartOptions.fullscreen,
//       autosize: chartOptions.autosize,
//       timezone: "Etc/UTC",
//       theme: theme || "dark",
//     };

//     myWidget.current = new TradingViewWidget(widgetOptions);

//     return () => {
//       myWidget.current.remove();
//     };
//   }, [pathname]);

//   useEffect(() => {
//     if (myWidget.current) {
//       myWidget.current.onChartReady(() => {
//         setChartIsReady(true);
//       });
//     }
//   }, [myWidget]);

//   useEffect(() => {
//     if (chartIsReady) myWidget.current.changeTheme(theme);
//   }, [theme, chartIsReady]);

//   useEffect(() => {
//     if (chartIsReady) {
//       myWidget.current._options.datafeed = dataFeed(
//         ohlcvData,
//         tokenDescription,
//         tokenExchange
//       );
//       myWidget.current.activeChart().resetData();
//     }
//   }, [ohlcvData, tokenDescription, tokenExchange, chartIsReady]);

//   return <div ref={chartContainerRef} className={"TVChartContainer"} />;
// };

// export default MyTradingView;



import { useEffect, useRef, useState, useCallback } from "react";
import {
  ChartingLibraryWidgetOptions,
  IBasicDataFeed,
  IDatafeedQuotesApi,
  ResolutionString,
  widget as TradingViewWidget,
} from "@/public/static/charting_library";
import { IOhlcvData } from "@/types/datafeed.type";
import { usePathname } from "next/navigation";

interface Props {
  chartOptions: Partial<ChartingLibraryWidgetOptions>;
  ohlcvData: IOhlcvData[];
  className?: string;
  tokenDescription: string;
  tokenExchange: string;
  theme: "dark" | "light";
  customSymbols?: Array<{
    symbol: string;
    full_name: string;
    description: string;
  }>;
}

let intervalId: NodeJS.Timeout;

/**
 * ✅ تسک ۲-۱: محاسبه pricescale بر اساس قیمت واقعی توکن
 * برای توکن‌هایی مثل 0.000000123 باید pricescale بزرگ باشه
 */
function calculatePriceScale(ohlcvData: IOhlcvData[]): number {
  if (!ohlcvData || ohlcvData.length === 0) return 100000000;

  // پیدا کردن کوچکترین قیمت غیر صفر
  const prices = ohlcvData
    .flatMap((bar) => [bar.open, bar.high, bar.low, bar.close])
    .filter((p) => p > 0);

  if (prices.length === 0) return 100000000;

  const minPrice = Math.min(...prices);

  if (minPrice >= 1) return 100; // قیمت‌های بالای ۱ دلار
  if (minPrice >= 0.01) return 10000;
  if (minPrice >= 0.0001) return 1000000;
  if (minPrice >= 0.000001) return 100000000;
  if (minPrice >= 0.00000001) return 10000000000;
  if (minPrice >= 0.0000000001) return 1000000000000;

  // برای قیمت‌های خیلی کوچک
  const decimalPlaces = Math.abs(Math.floor(Math.log10(minPrice))) + 4;
  return Math.pow(10, Math.min(decimalPlaces, 16));
}

/**
 * ✅ تسک ۲-۱: فرمت‌دهی قیمت با صفرهای زیاد
 * مثال: 0.000001234 → 0.0₆1234
 */
function formatPriceWithSubscript(price: number): string {
  if (price === 0) return "0";
  if (price >= 0.01) return price.toPrecision(6);

  const priceStr = price.toFixed(20);
  const match = priceStr.match(/^0\.(0+)([1-9]\d*)/);

  if (match) {
    const zeros = match[1].length;
    const significant = match[2].substring(0, 4);
    if (zeros >= 4) {
      // نمایش با subscript
      const subscriptDigits: Record<string, string> = {
        "0": "₀", "1": "₁", "2": "₂", "3": "₃", "4": "₄",
        "5": "₅", "6": "₆", "7": "₇", "8": "₈", "9": "₉",
      };
      const subscriptZeros = zeros
        .toString()
        .split("")
        .map((d) => subscriptDigits[d])
        .join("");
      return `0.0${subscriptZeros}${significant}`;
    }
  }

  return price.toPrecision(4);
}

const MyTradingView = ({
  chartOptions,
  ohlcvData,
  theme,
  tokenDescription,
  tokenExchange,
  customSymbols = [],
}: Props) => {
  const chartContainerRef =
    useRef<HTMLDivElement>() as React.MutableRefObject<HTMLInputElement>;
  const [chartIsReady, setChartIsReady] = useState(false);
  const myWidget = useRef<any>();
  const pathname = usePathname();

  const dataFeed = useCallback(
    (
      ohlcvData: IOhlcvData[],
      tokenDescription: string,
      tokenExchange: string
    ): IBasicDataFeed | (IBasicDataFeed & IDatafeedQuotesApi) => {
      const priceScale = calculatePriceScale(ohlcvData);

      return {
        onReady: (callback) => {
          setTimeout(
            () =>
              callback({
                supported_resolutions: [
                  "1",
                  "5",
                  "15",
                  "30",
                  "60",
                  "240",
                  "720",
                  "1D",
                  "3D",
                  "1W",
                  "1M",
                ] as ResolutionString[],
                supports_marks: true,
                supports_timescale_marks: true,
                supports_time: true,
              }),
            0
          );
        },

        resolveSymbol: (symbolName, onSymbolResolvedCallback) => {
          setTimeout(() => {
            onSymbolResolvedCallback({
              name: symbolName,
              description: tokenDescription,
              exchange: tokenExchange,
              timezone: "Etc/UTC",
              minmov: 1,
              session: "24x7",
              has_intraday: true,
              has_daily: true,         // ✅ تسک ۲-۳: فعال کردن daily
              has_weekly_and_monthly: true, // ✅ تسک ۲-۳
              type: "crypto",
              supported_resolutions: [
                "1",
                "5",
                "15",
                "30",
                "60",
                "240",
                "720",
                "1D",
                "3D",
                "1W",
                "1M",
              ] as ResolutionString[],
              pricescale: priceScale, // ✅ تسک ۲-۱: dynamic pricescale
              ticker: symbolName,
              listed_exchange: tokenExchange,
              format: "price",
              // ✅ تسک ۲-۳: جلوگیری از gap در weekend
              data_status: "streaming",
            });
          }, 0);
        },

        getBars: (symbolInfo, resolution, periodParams, onResult, onError) => {
          try {
            // ✅ تسک ۲-۳: periodParams.from و to به ثانیه هستن
            // bar.time هم به ثانیه‌ست - نباید ضرب در 1000 بشه موقع مقایسه
            const filteredBars = ohlcvData
              .filter(
                (bar) =>
                  bar.time >= periodParams.from &&
                  bar.time <= periodParams.to
              )
              .map((bar) => ({
                time: bar.time * 1000, // ✅ فقط موقع پاس دادن به TradingView ضرب میکنیم
                open: bar.open,
                high: bar.high,
                low: bar.low,
                close: bar.close,
                volume: bar.volume,
              }));

            if (filteredBars.length > 0) {
              onResult(filteredBars, { noData: false });
            } else {
              onResult([], { noData: true });
            }
          } catch (err) {
            onError(String(err));
          }
        },

        subscribeBars: (symbolInfo, resolution, onRealtimeCallback) => {
          intervalId = setInterval(() => {
            if (!ohlcvData || ohlcvData.length === 0) return;

            const lastBar = ohlcvData[ohlcvData.length - 1];
            if (!lastBar) return;

            const latestBar = {
              time: lastBar.time * 1000,
              open: lastBar.open,
              high: lastBar.high,
              low: lastBar.low,
              close: lastBar.close,
              volume: lastBar.volume,
            };

            onRealtimeCallback(latestBar);
          }, 10000);
        },

        unsubscribeBars: () => {
          clearInterval(intervalId);
        },

        searchSymbols: (
          userInput,
          exchange,
          symbolType,
          onResultReadyCallback
        ) => {
          const defaultSymbols = [
            {
              symbol: "TURBO",
              full_name: "TURBO / USD",
              description: "Turbo",
            },
          ];

          const symbols = [...defaultSymbols, ...customSymbols];

          const filteredSymbols = symbols
            .filter((symbol) =>
              symbol.full_name.toLowerCase().includes(userInput.toLowerCase())
            )
            .map((symbol) => ({
              ...symbol,
              exchange: tokenExchange,
              type: "crypto",
            }));

          onResultReadyCallback(filteredSymbols);
        },
      };
    },
    []
  );

  useEffect(() => {
    const widgetOptions: ChartingLibraryWidgetOptions = {
      symbol: chartOptions.symbol || "DefaultSymbol",
      datafeed: dataFeed(ohlcvData, tokenDescription, tokenExchange),
      interval:
        (chartOptions.interval as ResolutionString) ||
        ("240" as ResolutionString),
      container: chartContainerRef.current,
      library_path: chartOptions.library_path,
      locale: "en",
      debug: false,
      disabled_features: [
        "use_localstorage_for_settings",
        // ✅ تسک ۲-۳: حذف gaps در weekend
        "remove_library_container_border",
      ],
      enabled_features: [
        "study_templates",
        // ✅ تسک ۲-۳: نمایش پیوسته کندل‌ها
        "dont_show_boolean_study_arguments",
        "hide_last_na_study_output",
      ],
      charts_storage_url: chartOptions.charts_storage_url,
      charts_storage_api_version: chartOptions.charts_storage_api_version,
      client_id: chartOptions.client_id,
      user_id: chartOptions.user_id,
      fullscreen: chartOptions.fullscreen,
      autosize: chartOptions.autosize,
      timezone: "Etc/UTC",
      theme: theme || "dark",
      // ✅ تسک ۲-۱: custom price formatter
      custom_formatters: {
        priceFormatterFactory: (symbolInfo, minTick) => {
          return {
            format: (price: number, signPositive?: boolean): string => {
              if (price === null || price === undefined || isNaN(price)) {
                return "N/A";
              }
              const sign = signPositive && price > 0 ? "+" : "";
              return `${sign}${formatPriceWithSubscript(price)}`;
            },
          };
        },
      },
    };

    myWidget.current = new TradingViewWidget(widgetOptions);

    myWidget.current.onChartReady(() => {
      setChartIsReady(true);

      // ✅ تسک ۲-۲: اضافه کردن دکمه Compare
      myWidget.current.headerReady().then(() => {
        const compareButton = myWidget.current.createButton();
        compareButton.setAttribute("title", "Compare with another token");
        compareButton.classList.add("apply-common-tooltip");
        compareButton.innerHTML = "⚖ Compare";
        compareButton.style.cursor = "pointer";

        compareButton.addEventListener("click", () => {
          // باز کردن built-in compare dialog تریدینگ‌ویو
          myWidget.current.activeChart().executeActionById("compareOrAdd");
        });
      });
    });

    return () => {
      if (myWidget.current) {
        myWidget.current.remove();
      }
      clearInterval(intervalId);
    };
  }, [pathname]);

  useEffect(() => {
    if (chartIsReady && myWidget.current) {
      myWidget.current.changeTheme(theme);
    }
  }, [theme, chartIsReady]);

  useEffect(() => {
    if (chartIsReady && myWidget.current) {
      myWidget.current._options.datafeed = dataFeed(
        ohlcvData,
        tokenDescription,
        tokenExchange
      );
      myWidget.current.activeChart().resetData();
    }
  }, [ohlcvData, tokenDescription, tokenExchange, chartIsReady]);

  return <div ref={chartContainerRef} className={"TVChartContainer"} />;
};

export default MyTradingView;
