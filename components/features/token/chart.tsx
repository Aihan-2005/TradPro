

"use client";

import { useState, useMemo } from "react";
import {
  ChartingLibraryWidgetOptions,
  ResolutionString,
} from "@/public/static/charting_library";
import { IDatafeed, IOhlcvData } from "@/types/datafeed.type";
import { getDataFeed } from "@/services/http/token.http";
import { useQuery } from "@tanstack/react-query";
import { Skeleton } from "@/components/ui/skeleton";
import dynamic from "next/dynamic";
import Script from "next/script";

const MyTradingView = dynamic(() => import("./MyTradingView"), {
  ssr: false,
  loading: () => <Skeleton className="w-full h-[600px]" />,
});

const defaultWidgetProps: Partial<ChartingLibraryWidgetOptions> = {
  interval: "240" as ResolutionString,
  library_path: "/static/charting_library/",
  locale: "en",
  fullscreen: false,
  autosize: true,
  time_frames: [
    { text: "5m",  resolution: "5"   as ResolutionString, description: "5 Minutes"  },
    { text: "15m", resolution: "15"  as ResolutionString, description: "15 Minutes" },
    { text: "30m", resolution: "30"  as ResolutionString, description: "30 Minutes" },
    { text: "1H",  resolution: "60"  as ResolutionString, description: "1 Hour"     },
    { text: "4H",  resolution: "240" as ResolutionString, description: "4 Hours"    },
    { text: "8H",  resolution: "480" as ResolutionString, description: "8 Hours"    },
    { text: "12H", resolution: "720" as ResolutionString, description: "12 Hours"   },
    { text: "1D",  resolution: "D"   as ResolutionString, description: "1 Day"      },
    { text: "3D",  resolution: "3D"  as ResolutionString, description: "3 Days"     },
    { text: "1W",  resolution: "W"   as ResolutionString, description: "1 Week"     },
  ],
};

interface Props {
  network: string;
  tokenAddress: string;
  className?: string;
  tokenDescription: string;
  tokenExchange: string;
}


function parseOhlcvList(data: IDatafeed | undefined): IOhlcvData[] {
  if (!data?.data?.attributes?.ohlcv_list) return [];

  return data.data.attributes.ohlcv_list
    .filter(
      (item) =>
        Array.isArray(item) &&
        item.length >= 5 &&
        item[0] > 0 &&
        item[1] > 0  
    )
    .map((item) => ({
      time:   item[0],       
      open:   item[1],
      high:   item[2],
      low:    item[3],
      close:  item[4],
      volume: item[5] ?? 0,
    }))
    .sort((a, b) => a.time - b.time);
}


function mergeOhlcvData(
  minuteData: IOhlcvData[],
  hourData: IOhlcvData[],
  dayData: IOhlcvData[]
): IOhlcvData[] {
  const dataMap = new Map<number, IOhlcvData>();

  dayData.forEach((bar)    => dataMap.set(bar.time, bar));
  hourData.forEach((bar)   => dataMap.set(bar.time, bar));
  minuteData.forEach((bar) => dataMap.set(bar.time, bar));

  return Array.from(dataMap.values()).sort((a, b) => a.time - b.time);
}

export default function Chart({
  tokenAddress,
  network,
  tokenExchange,
  tokenDescription,
  className,
}: Props) {
  const [isScriptReady, setIsScriptReady] = useState(false);

  const {
    data: minuteDatafeed,
    isSuccess: isMinuteSuccess,
  } = useQuery<IDatafeed>({
    queryKey: ["ohlcvData", "minute", tokenAddress, network],
    queryFn: () =>
      getDataFeed({
        params: {
          contractAddress: tokenAddress,
          network,
          timeframe: "minute",
          aggregate: 5,
        },
      }),
    staleTime: 60_000,
    enabled: !!tokenAddress && !!network,
  });

  const {
    data: hourDatafeed,
    isSuccess: isHourSuccess,
  } = useQuery<IDatafeed>({
    queryKey: ["ohlcvData", "hour", tokenAddress, network],
    queryFn: () =>
      getDataFeed({
        params: {
          contractAddress: tokenAddress,
          network,
          timeframe: "hour",
          aggregate: 1,
        },
      }),
    staleTime: 60_000,
    enabled: !!tokenAddress && !!network,
  });

  const {
    data: dayDatafeed,
    isSuccess: isDaySuccess,
  } = useQuery<IDatafeed>({
    queryKey: ["ohlcvData", "day", tokenAddress, network],
    queryFn: () =>
      getDataFeed({
        params: {
          contractAddress: tokenAddress,
          network,
          timeframe: "day",
          aggregate: 1,
        },
      }),
    staleTime: 60_000,
    enabled: !!tokenAddress && !!network,
  });

  const ohlcvData = useMemo<IOhlcvData[]>(() => {
    if (!isMinuteSuccess) return [];

    const minute = parseOhlcvList(minuteDatafeed);
    const hour   = isHourSuccess ? parseOhlcvList(hourDatafeed)  : [];
    const day    = isDaySuccess  ? parseOhlcvList(dayDatafeed)   : [];

    return mergeOhlcvData(minute, hour, day);
  }, [
    isMinuteSuccess,
    isHourSuccess,
    isDaySuccess,
    minuteDatafeed,
    hourDatafeed,
    dayDatafeed,
  ]);

  const symbolName = useMemo(() => {
    const meta = minuteDatafeed?.meta;
    if (!meta) return "TOKEN/USD";

    const basePart  = meta.base?.symbol  || meta.base?.name  || "TOKEN";
    const quotePart = meta.quote?.symbol || meta.quote?.name || "USD";

    return `${basePart}/${quotePart}`;
  }, [minuteDatafeed]);

  const chartOptions = useMemo<Partial<ChartingLibraryWidgetOptions>>(
    () => ({
      ...defaultWidgetProps,
      symbol: symbolName,
    }),
    [symbolName]
  );

  const isDataReady    = isMinuteSuccess && ohlcvData.length > 0;
  const shouldShowChart = isDataReady && isScriptReady;

  return (
    <div className={className}>
      <Script
        src="/static/charting_library/charting_library.standalone.js"
        strategy="lazyOnload"
        onReady={() => {
          console.log(" charting_library.standalone.js loaded");
          setIsScriptReady(true);
        }}
        onError={() => {
          console.error("Failed to load charting_library.standalone.js");
        }}
      />

      {shouldShowChart ? (
        <div className="h-full w-full my-6 md:my-7">
          <MyTradingView
            chartOptions={chartOptions}
            ohlcvData={ohlcvData}
            theme="dark"
            tokenExchange={tokenExchange}
            tokenDescription={tokenDescription}
            tokenAddress={tokenAddress}
            network={network}
          />
        </div>
      ) : (
        <Skeleton className="w-full h-[600px]" />
      )}
    </div>
  );
}
