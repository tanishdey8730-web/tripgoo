import { VirtualTour } from '../../models/VirtualTour.js';
import { TravelReel } from '../../models/TravelReel.js';
import { seedVirtualTours } from '../../data/seedVirtualTours.js';
import { seedTravelReels } from '../../data/seedTravelReels.js';

export async function ensureVxSeed() {
  const [tourCount, reelCount] = await Promise.all([VirtualTour.countDocuments(), TravelReel.countDocuments()]);
  if (tourCount === 0) await VirtualTour.insertMany(seedVirtualTours);
  if (reelCount === 0) await TravelReel.insertMany(seedTravelReels);
}

