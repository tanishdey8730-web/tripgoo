import 'dotenv/config';
import { createApp } from './app.js';
import { connectDb } from './config/db.js';
import { ensureSeedHotels } from './controllers/hotel.controller.js';
import { ensureSeedTrips } from './controllers/trip.controller.js';
import { ensureVxSeed } from './controllers/vx/seed.controller.js';

const port = Number(process.env.PORT || 5000);

async function main() {
  await connectDb(process.env.MONGODB_URI);
  await ensureSeedHotels();
  await ensureSeedTrips();
  await ensureVxSeed();

  const app = createApp();

  app.listen(port, () => {
    // eslint-disable-next-line no-console
    console.log(`TripGo API listening on http://localhost:${port}`);
  });
}

main().catch((err) => {
  // eslint-disable-next-line no-console
  console.error(err);
  process.exit(1);
});

