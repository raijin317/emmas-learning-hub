/* What Cloudflare runs. Before the first answer after a deploy it brings the lessons of that deploy into the database, so a git push is all a new lesson needs.
   npm run build makes the parcel. On this computer the parcel is empty, because npm run library:sync does this work there. */
import parcel from '../../../dist/library.txt';
import type { Env } from './db.ts';
import { deliver } from './deliver.ts';
import app from './index.ts';

let delivered = parcel === '';

export default {
  async fetch(request: Request, env: Env): Promise<Response> {
    if (!delivered) {
      try {
        const changes = await deliver(env.DB, parcel);
        delivered = true;
        if (changes.length) console.log(`Lessons brought by this deploy: ${changes.map(c => `${c.kind} ${c.id}`).join(', ')}`);
      } catch (error) { console.error('The lessons of this deploy are not on the website yet; the next request tries again.', error); }
    }
    return app.fetch(request, env);
  },
};
