# TradPro · Dextrading frontend

A Next.js codebase for exploring decentralized-exchange activity, token details and wallet data. The default release branch includes token charts, watchlists, wallet adapters and swap components. Its home route requests top NFT trades and renders a minimal shell, so the component catalog is broader than the home screen.

## Develop locally

From the repository root:

```sh
npm ci
npm run dev
```

Open `http://localhost:3000`. The home request uses `NEXT_PUBLIC_BASE_URL_ONE` for the `/topNft` endpoint, and site metadata uses `NEXT_PUBLIC_BASE_URL_SEVEN`. Configure the corresponding service origins in `.env.local` for the routes you are exploring. The application does not ship a local market-data backend. Browser-visible `NEXT_PUBLIC_*` settings should contain only values suitable for publication.

## Trace a feature

| Feature | Source |
| --- | --- |
| Home request and page metadata | [Home route](app/page.tsx) and [NFT service](services/http/nft.http.ts) |
| Token-specific routing | [Token routes](app/tokens) |
| Tracked-wallet groups and watchlists | [Followed wallets](components/features/followed-wallets) |
| Wallet selection and swap UI | [Swap components](components/features/swap) |

Use `npm run build` to compile the app. The `postbuild` script generates the sitemap. For container configuration, see the [Dockerfile](Dockerfile) and [Compose file](docker-compose.yml).

## License

The repository does not include an open-source license.
