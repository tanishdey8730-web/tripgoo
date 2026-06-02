export const seedHotels = [
  {
    name: 'Hotel Valencia Center',
    location: 'Valencia, Spain',
    description:
      'A modern city stay with easy access to Valencia’s old town, beach promenades, and vibrant food scene.',
    amenities: ['WiFi', 'Pool', 'Spa', 'Restaurant', 'Gym', 'Airport shuttle'],
    image:
      'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1200&auto=format&fit=crop&q=60',
    images: [
      'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1200&auto=format&fit=crop&q=60',
      'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=1200&auto=format&fit=crop&q=60',
      'https://images.unsplash.com/photo-1445019980597-93fa8acb246c?w=1200&auto=format&fit=crop&q=60',
      'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=1200&auto=format&fit=crop&q=60',
    ],
    rating: 8.7,
    rooms: [
      { type: 'Standard', pricePerNight: 8900, maxGuests: 2, inventory: 20 },
      { type: 'Deluxe', pricePerNight: 12900, maxGuests: 3, inventory: 12 },
      { type: 'Suite', pricePerNight: 18900, maxGuests: 4, inventory: 6 },
    ],
    coordinates: { lat: 39.4699, lng: -0.3763 },
  },
  {
    name: 'Burj Al Arab',
    location: 'Dubai, UAE',
    description:
      'An iconic luxury experience with panoramic sea views, curated dining, and world-class service.',
    amenities: ['Private beach', 'Butler service', 'Spa', 'Fine dining', 'Helipad', 'Concierge'],
    image:
      'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=1200&auto=format&fit=crop&q=60',
    images: [
      'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=1200&auto=format&fit=crop&q=60',
      'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=1200&auto=format&fit=crop&q=60',
      'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1200&auto=format&fit=crop&q=60',
    ],
    rating: 9.5,
    rooms: [
      { type: 'Sky Deluxe', pricePerNight: 85000, maxGuests: 2, inventory: 10 },
      { type: 'Panoramic Suite', pricePerNight: 120000, maxGuests: 3, inventory: 5 },
    ],
    coordinates: { lat: 25.1412, lng: 55.1853 },
  },
  {
    name: "Backpacker's Cove Hostel",
    location: 'Goa, India',
    description:
      'A social, budget-friendly base near the beach—perfect for backpackers, remote workers, and weekend getaways.',
    amenities: ['WiFi', 'Lockers', 'Common kitchen', 'Cafe', 'Near beach', 'Tours desk'],
    image:
      'https://images.unsplash.com/photo-1582719508461-905c673771fd?w=1200&auto=format&fit=crop&q=60',
    images: [
      'https://images.unsplash.com/photo-1582719508461-905c673771fd?w=1200&auto=format&fit=crop&q=60',
      'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=1200&auto=format&fit=crop&q=60',
      'https://images.unsplash.com/photo-1445019980597-93fa8acb246c?w=1200&auto=format&fit=crop&q=60',
    ],
    rating: 8.4,
    rooms: [
      { type: 'Dorm Bed', pricePerNight: 1450, maxGuests: 1, inventory: 50 },
      { type: 'Private Room', pricePerNight: 3200, maxGuests: 2, inventory: 10 },
    ],
    coordinates: { lat: 15.2993, lng: 74.124 },
  },
];

