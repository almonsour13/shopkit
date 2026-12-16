# Content glossary

Approved on 2026-12-16. Use one term consistently for each concept. This glossary governs customer-facing and admin-facing copy; it does not change API names, database fields, or route URLs.

| Concept | Preferred term | Usage |
|---|---|---|
| A customer’s current selection of products before placing it | **Order** | Use “order” in customer-facing copy, including “Add to order” and “Clear order”. Do not call it a “cart”. |
| A sellable entry in the catalogue | **Product** | Use “product” for catalogue entries, product pages, and product administration. |
| One product line or counted entry in an order | **Item** | Use “item” when describing the number of entries in an order, with correct singular and plural forms: “1 item” and “2 items”. |
| The count of a specific product in an order or in stock | **Quantity** | Use “quantity” for fields and table headings. Use a number with its noun in customer-facing summaries when needed. |
| Reaching an order or stock limit | **Maximum** | Use “Maximum in your order” for the order cap and “Maximum available in stock” for the stock cap. Avoid the abbreviation “Max”. |
| Goods available to sell or fulfil orders | **Stock** | Use “stock” in customer-facing availability and stock validation copy, such as “Checking stock...”. |
| Admin area for tracking and managing stock | **Inventory** | Use “inventory” for the admin section and its navigation label. “Stock movements” names changes to stock. |
| Entering an admin account | **Sign in** | Use as a verb and button label: “Sign in”. Loading state: “Signing in...”. Do not use “log in” or “login” in user-facing copy. |
| Ending an admin session | **Log out** | Use as a verb and button label: “Log out”. Loading state: “Logging out...”. Do not use “Logout”. |
| Starting the Messenger hand-off for an order | **Check out via Messenger** | Use this phrase for the action. Explain that the order is copied and Messenger opens; do not call the order a cart. |
| Customer messaging channel | **Messenger** | Capitalise as shown. Use “Facebook Messenger” only when the full service name is needed for clarity. |
| A store’s public name | **Store name from `STORE_INFO.name`** | Use the configured value as the single source for header, footer, hero, and page metadata. Do not introduce a second store-name literal. |
| Human-readable order state | **Status label** | Use the existing readable labels (for example, “Pending” and “Completed”), never raw enum values. Keep status text visible rather than relying on colour alone. |
| The page heading | **Page name in sentence case** | Use one `<h1>` that names the current page. Navigation labels should match the corresponding page name. |
| A temporary in-progress label | **Present participle** | Use a clear action in progress, such as “Saving...” or “Checking stock...”. Keep the same ellipsis style throughout. |

## Writing conventions

- Use English (Philippines), sentence case, and plain, direct wording.
- Buttons start with a specific verb and name the action. Do not use “Submit”, “OK”, or “Click here”.
- Do not add periods to buttons, labels, headings, or short list items. Complete sentences end with a period.
- Use one apostrophe style and one ellipsis style consistently.
- Use `formatMoney` for money and the shared date formatter for dates. Do not show internal IDs, ISO date strings, or raw enum values.
- Error messages explain what happened and what the user can do next. Empty states explain why they are empty and give a relevant next action.
- Do not state unverified business details. Keep unknown claims or values marked `TODO(owner)` until confirmed.

## Owner confirmation still required

The glossary does not verify business facts. Confirm the store name and description, address and map details, opening hours, stock availability claims, payment and fulfilment terms, delivery area, Messenger contact process, and whether order rejection or cancellation can be reversed before changing related copy.
