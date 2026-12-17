# Оцінка потреб (Cloudflare Workers, розгортання з GitHub)

Завантажте весь вміст цього архіву в корінь репозиторію GitHub
(`public/`, `worker.js`, `wrangler.jsonc`, `package.json`, `README.md`).

Cloudflare: Workers & Pages → Create → Import a repository → виберіть репозиторій.
Команда збірки лишається порожньою, команда розгортання `npx wrangler deploy`.

Сховище KV (binding `CASES`) Cloudflare створить сам під час першого розгортання.
Якщо цього не станеться, створіть KV вручну (Storage & databases → KV) і додайте
`"id": "<id>"` у `wrangler.jsonc` до запису `CASES`.

Кейси зберігаються в KV. Якщо сайт закрито Cloudflare Access, вони розділяються
за e-mail користувача, інакше спільні для всіх. Лише вигадані дані.
