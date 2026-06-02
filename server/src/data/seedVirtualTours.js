export const seedVirtualTours = [
  {
    title: 'Valencia Center — 360° Tour',
    destination: 'Valencia, Spain',
    category: 'Hotel',
    thumbnail:
      'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=1200&auto=format&fit=crop&q=60',
    areas: [
      {
        areaId: 'lobby',
        name: 'Lobby',
        panoramaUrl:
          'https://pannellum.org/images/alma.jpg',
        thumbnailUrl:
          'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800&auto=format&fit=crop&q=60',
        hotspots: [
          {
            pitch: -2,
            yaw: 110,
            type: 'info',
            title: 'Welcome',
            text: '24/7 reception · concierge · luggage storage',
          },
          {
            pitch: -5,
            yaw: 40,
            type: 'nav',
            title: 'Deluxe Room',
            targetAreaId: 'deluxe',
          },
          {
            pitch: -10,
            yaw: -60,
            type: 'cta',
            title: 'Book',
            text: 'Check availability and book instantly.',
            cta: { label: 'Book now', url: '/hotels' },
          },
        ],
      },
      {
        areaId: 'deluxe',
        name: 'Deluxe Room',
        panoramaUrl:
          'https://pannellum.org/images/bma-0.jpg',
        thumbnailUrl:
          'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=800&auto=format&fit=crop&q=60',
        hotspots: [
          { pitch: -5, yaw: 200, type: 'nav', title: 'Back to Lobby', targetAreaId: 'lobby' },
          { pitch: -2, yaw: 20, type: 'info', title: 'Amenities', text: 'King bed · WiFi · City view · Work desk' },
        ],
      },
    ],
    active: true,
  },
];

