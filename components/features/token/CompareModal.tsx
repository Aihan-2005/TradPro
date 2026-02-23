"use client";

import { useState, useEffect, useRef } from "react";
import { searchToken } from "@/services/http/token.http";
import { IToken } from "@/types/token.type";
import {
  Dialog,
  DialogContent,
  DialogTitle,
  DialogHeader,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useDebounce } from "use-debounce";
import { useQuery } from "@tanstack/react-query";
import Loading from "@/components/common/Loading";
import PriceFormatter from "@/utils/PriceFormatter";
import { formatCash } from "@/utils/numbers";
import { minifyContract, truncate } from "@/utils/truncate";
import { ImageComp } from "@/components/common/ImageComp";
import dayjs from "dayjs";
import relativeTime from "dayjs/plugin/relativeTime";

dayjs.extend(relativeTime);


type TokenDataItem = NonNullable<IToken["data"]>[number];

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSelect: (
    network: string,
    pairAddress: string,
    name: string,
    symbol: string
  ) => void;
}

export default function CompareModal({ isOpen, onClose, onSelect }: Props) {
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch] = useDebounce(searchTerm, 300);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (isOpen) {
      setSearchTerm("");
      setTimeout(() => inputRef.current?.focus(), 80);
    }
  }, [isOpen]);

  const { data: tokenData, isFetching } = useQuery<IToken | undefined>({
    queryKey: ["compareSearch", debouncedSearch],
    queryFn: async () => {
      if (!debouncedSearch || debouncedSearch.trim().length < 2)
        return undefined;
      const res = await searchToken({
        params: { currencyAddress: debouncedSearch.trim() },
      });
      return res ?? undefined;
    },
    enabled: !!debouncedSearch && debouncedSearch.trim().length >= 2,
  });

  const handleSelect = (item: TokenDataItem) => {
    const rawId: string =
      item.relationships?.base_token?.data?.id ?? item.id ?? "";
    const underscoreIdx = rawId.indexOf("_");
    if (underscoreIdx === -1) return;

    const network = rawId.substring(0, underscoreIdx);
    const pairAddress =
      item.attributes?.address ?? rawId.substring(underscoreIdx + 1);
    const name = item.attributes?.name ?? "Unknown";
    const symbol = name.split("/")[0] ?? "???";

    onSelect(network, pairAddress, name, symbol);
    onClose();
  };

  const tokens: TokenDataItem[] = tokenData?.data ?? [];

  return (
    <Dialog open={isOpen} onOpenChange={(v) => !v && onClose()}>
      <DialogContent className="p-0 max-w-5xl rounded-md w-[99%] top-[10vh] translate-y-[0] md:top-[40%] md:translate-y-[-40%]">
        <DialogHeader>
          <DialogTitle className="sr-only">Compare Token</DialogTitle>
        </DialogHeader>

        <Input
          ref={inputRef}
          placeholder="Search token address or name to compare..."
          className="focus-visible:ring-0 h-12 rounded-b-none"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />

        {tokens.length > 0 ? (
          <ScrollArea className="max-h-80 md:max-h-96 w-full px-3 pb-4">
            <ScrollBar orientation="horizontal" />
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead className="sticky left-0 bg-[hsl(var(--background))] z-10">
                    Token
                  </TableHead>
                  <TableHead>Price</TableHead>
                  <TableHead>Change 24h</TableHead>
                  <TableHead>Liquidity</TableHead>
                  <TableHead>Volume 24h</TableHead>
                  <TableHead>Chain</TableHead>
                  <TableHead>Dex</TableHead>
                  <TableHead>Age</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {tokens.map((item) => (
                  <TableRow
                    key={item.id}
                    className="cursor-pointer"
                    onClick={() => handleSelect(item)}
                  >
                    <TableCell className="font-medium flex items-center justify-start gap-4 w-56 sticky left-0 bg-[hsl(var(--background))] z-10">
                      <div className="w-10 h-10 shrink-0">
                        <Avatar>
                          <AvatarImage
                            src={item.imageUrl2}
                            alt={item.attributes?.name ?? "token"}
                          />
                          <AvatarFallback>
                            {item.attributes?.name?.charAt(0) ?? "?"}
                          </AvatarFallback>
                        </Avatar>
                      </div>
                      <div className="flex flex-col items-start justify-center gap-1 min-w-0">
                        <div className="whitespace-nowrap">
                          {item.attributes?.name &&
                            truncate(item.attributes.name, 15)}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {item.attributes?.address &&
                            minifyContract(item.attributes.address)}
                        </div>
                      </div>
                    </TableCell>

                    <TableCell>
                      {item.attributes?.base_token_price_usd &&
                        PriceFormatter({
                          value: +item.attributes.base_token_price_usd,
                        })}
                    </TableCell>

                    <TableCell>
                      <span
                        className={
                          Number(
                            item.attributes?.price_change_percentage?.h24
                          ) >= 0
                            ? "text-green-500"
                            : "text-red-500"
                        }
                      >
                        {item.attributes?.price_change_percentage?.h24 ?? "—"}%
                      </span>
                    </TableCell>

                    <TableCell>
                      {item.attributes?.reserve_in_usd != null
                        ? `$${formatCash(+item.attributes.reserve_in_usd)}`
                        : "—"}
                    </TableCell>

                    <TableCell className="whitespace-nowrap">
                      {item.attributes?.volume_usd?.h24
                        ? `$${formatCash(+item.attributes.volume_usd.h24)}`
                        : "—"}
                    </TableCell>

                    <TableCell>
                      <ImageComp
                        src={`/networks/${item.id?.split("_")[0]}.png`}
                        height={20}
                        width={20}
                        alt={item.id?.split("_")[0] ?? "chain"}
                      />
                    </TableCell>

                    <TableCell className="text-xs">
                      {item.relationships?.dex?.data?.id ?? "—"}
                    </TableCell>

                    <TableCell className="whitespace-nowrap text-xs">
                      {item.attributes?.pool_created_at
                        ? dayjs().to(item.attributes.pool_created_at)
                        : "—"}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </ScrollArea>
        ) : (
          <div className="pb-6">
            {isFetching ? (
              <div className="flex items-center justify-center py-8">
                <Loading width={50} height={50} />
              </div>
            ) : debouncedSearch.length >= 2 ? (
              <p className="text-muted-foreground opacity-40 flex items-center justify-center py-8">
                No results found for &quot;{debouncedSearch}&quot;
              </p>
            ) : (
              <p className="text-muted-foreground opacity-40 flex items-center justify-center py-8">
                Type token address or name to compare
              </p>
            )}
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
