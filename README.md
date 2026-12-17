# Оцінка потреб: розгортання в Cloudflare

1. `npm install`
2. `npx wrangler kv namespace create CASES` і вставте отриманий id у `wrangler.jsonc` замість ВСТАВТЕ_ID_KV.
3. `npx wrangler deploy`

Кейси зберігаються в KV. Якщо сайт закрито Cloudflare Access, кейси розділяються за e-mail користувача, інакше вони спільні для всіх.
Це прототип лише для вигаданих даних.
