# Weidian Shopping Agent URL Spec (2027)

A lightweight, zero-dependency JSON specification and ES module for parsing and converting **Weidian** product URLs across **16 active China shopping & freight-forwarding agents** — with **zero injected affiliate/referral parameters** and strict host validation.

- **Live browser tool (single + 50-line batch + CSV export):** [WDHaul Free Weidian Link Converter](https://wdhaul.com/tools/link-converter)
- **Parcel weight & volumetric estimator:** [WDHaul Haul Shipping Calculator](https://wdhaul.com/tools/shipping-calculator)
- **Live USD price benchmarks across 16,585 finds:** [2027 Weidian Catalog Price Index](https://wdhaul.com/guides/catalog-price-index)

---

## Why this repository exists

Most community spreadsheets and browser scripts still reference shut-down platforms, inject forced referral parameters (`inviteCode` / `affcode`), or fail to validate lookalike hostnames.

`weidian-agent-url-spec` provides:
1. A clean, versioned [`agents.json`](./agents.json) listing only **live-verified active platforms** (14 direct-link agents + 2 paste-to-buy agents).
2. A strict, zero-dependency parser (`extractWeidianId`) that extracts clean numeric Weidian IDs from agent URLs, mobile aliases, and shop subdomains while rejecting spoofed domains and non-Weidian marketplaces.
3. Clean URL builders (`buildWeidianUrl`, `buildAgentUrl`, `convertToAllAgents`) with TypeScript definitions (`index.d.ts`).

---

## Quick Start

```js
import { extractWeidianId, buildAgentUrl, convertToAllAgents } from './index.mjs';

// 1. Extract a clean Weidian ID from any supported agent URL (strips referral params)
const id = extractWeidianId(
  'https://oopbuy.com/product/weidian/7925470160?inviteCode=example'
);
// => "7925470160"

// 2. Build a clean link for another active agent
const superbuyUrl = buildAgentUrl('superbuy', id);
// => "https://www.superbuy.com/en/page/buy?from=search-input&url=https%3A%2F%2Fweidian.com%2Fitem.html%3FitemID%3D7925470160"

// 3. Convert to Weidian + all 14 direct shopping agents at once
const all = convertToAllAgents(id);
console.log(all.weidian, all.links.kakobuy, all.links.usfans);
```

Run tests (Node.js 18+):

```bash
npm test
```

---

## Supported Active Platforms (16)

| Platform | Key | Mode | URL Pattern |
|---|---|---|---|
| **KakoBuy** | `kakobuy` | Direct | `https://item2.kakobuy.com/item/details?url=WEIDIAN_SOURCE_URL` |
| **Superbuy** | `superbuy` | Direct | `https://www.superbuy.com/en/page/buy?from=search-input&url=WEIDIAN_SOURCE_URL` |
| **CSSBuy** | `cssbuy` | Direct | `https://www.cssbuy.com/shop/goodsDetail?type=micro&id=WEIDIAN_ITEM_ID` |
| **Sugargoo** | `sugargoo` | Direct | `https://www.sugargoo.com/products?productLink=WEIDIAN_SOURCE_URL` |
| **OOPBuy** | `oopbuy` | Direct | `https://oopbuy.com/product/weidian/WEIDIAN_ITEM_ID` |
| **LitBuy** | `litbuy` | Direct | `https://litbuy.com/product/2/WEIDIAN_ITEM_ID` |
| **USFans** | `usfans` | Direct | `https://usfans.com/product/3/WEIDIAN_ITEM_ID` |
| **HipoBuy** | `hipobuy` | Direct | `https://hipobuy.com/product/weidian/WEIDIAN_ITEM_ID` |
| **JoyaGoo** | `joyagoo` | Direct | `https://joyagoo.com/product?id=WEIDIAN_ITEM_ID&platform=WEIDIAN` |
| **Fishgoo** | `fishgoo` | Direct | `https://www.fishgoo.com/#/product?productLink=ENCODED_SOURCE_URL` |
| **LoveGoBuy** | `lovegobuy` | Direct | `https://www.lovegobuy.com/product?id=WEIDIAN_ITEM_ID&shop_type=weidian` |
| **FansBuy** | `fansbuy` | Direct | `https://fansbuy.com/item-micro-WEIDIAN_ITEM_ID.html` |
| **PikoBuy** | `pikobuy` | Direct | `https://www.pikobuy.com/product/detail?productUrl=WEIDIAN_SOURCE_URL` |
| **ZentBuy** | `zentbuy` | Direct | `https://www.zentbuy.com/products/details?id=WEIDIAN_ITEM_ID&channel=WEIDIAN` |
| **MyCNBox** | `mycnbox` | Paste / Parse | `https://www.mycnbox.com/goodsDetail?mallType=weidian&itemId=WEIDIAN_ITEM_ID` |
| **BaseTao** | `basetao` | Paste-to-Buy | Paste `https://weidian.com/item.html?itemID=WEIDIAN_ITEM_ID` into search bar |

> Need a searchable directory of 16,500+ Weidian items with instant 16-agent switching? See [WDHaul's 2027 Multi-Agent Spreadsheet Guide](https://wdhaul.com/guides/best-rep-spreadsheet).

---

## Security & Validation Guarantees

- **Strict hostname matching**: Rejects lookalike domains such as `weidian.com.evil.example`, URL credentials (`user@weidian.com`), non-HTTP schemes, and non-Weidian marketplace flags (`platform=TAOBAO`).
- **Zero affiliate injection**: Output URLs never append referral, invite, or tracking codes.
- **Zero runtime dependencies**: Pure Node.js ESM (`>= 18`).

## License

MIT © 2027 WDHaul Contributors
