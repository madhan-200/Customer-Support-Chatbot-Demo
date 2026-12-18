# Avélin • Fashion shopping assistant

[Open the live Avélin demo](https://avelin-ai-shopping-assistant.vercel.app)

Avélin is an interactive portfolio demo for a fictional Indian fashion store. Ava uses a small English text classifier, catalogue filters and fixed store policies to answer questions. It runs without model API keys.

## Try the demo

1. Ask Ava for “Dresses under ₹2,000” and follow up with “In black”.
2. Open a product, choose a size, add it to the bag and place a simulated order. Use a fictional email.
3. Track the sample order AV-1042 using maya@example.com. Try a wrong email to see the rejection.
4. Select **Talk to a stylist** and use the sample details. Open **Admin** and select **Leads** to inspect the result.

## Run locally

Use Node.js 22 or 24. Run the following commands in the repository root.

```sh
npm ci
npm test
npm start
```

Open http://127.0.0.1:3000. Run `npm run build` for the static distribution in `dist/`. Vercel runs the tests before building.

## Project map

- `app/` contains the React storefront, chat interface and demo inbox.
- `lib/store.ts` contains the products, sample order and policies.
- `lib/model.ts` and `lib/engine.ts` implement TF-IDF nearest-neighbour intent matching, follow-up state, size and price filters, order matching and lead capture.
- `lib/offline.ts` stores demo records in the visitor’s browser. Anyone using the same browser profile can see that profile’s examples. Use fictional information only.
- `tests/` covers 33 chat scenarios, all 12 product lookups and simulated checkout.
- `workflows/` contains the manual n8n test suite and an inactive WhatsApp workflow template. The API URL in the template is a placeholder. Configure the private endpoint and n8n credentials separately before testing delivery.
- `private-adapter/` preserves the server route, identity helper, transport and D1 schema from the private edition for reference. These files require its Cloudflare and ChatGPT runtime and are excluded from the Vercel bundle.

## Scope

The public demo keeps each browser’s orders, conversations and leads separate from the private store database. The WhatsApp tab is a simulation. No real messages, payments, refunds or shipments are triggered. Use verified customer identity and role-based staff access before connecting any real data.
