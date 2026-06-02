/* ============================================================
   TRIPGO — APP.JS
   Mock backend: localStorage-based data store
   ============================================================ */

// ──────────────────────────────────────────────
// THEME (static pages)
// ──────────────────────────────────────────────
const THEME_KEY = 'tripgo_theme';
function getSystemTheme() {
  return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}
function applyTheme(themePref) {
  const resolved = themePref === 'system' ? getSystemTheme() : themePref;
  document.documentElement.dataset.theme = resolved;
  document.documentElement.style.colorScheme = resolved;
}
function initTheme() {
  const stored = localStorage.getItem(THEME_KEY);
  const pref = stored === 'light' || stored === 'dark' || stored === 'system' ? stored : 'system';
  applyTheme(pref);
  // listen for system changes only if system mode
  if (pref === 'system' && window.matchMedia) {
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    mq.addEventListener?.('change', () => applyTheme('system'));
  }
}
function toggleTheme() {
  const stored = localStorage.getItem(THEME_KEY);
  const pref = stored === 'light' || stored === 'dark' || stored === 'system' ? stored : 'system';
  const current = pref === 'system' ? getSystemTheme() : pref;
  const next = current === 'dark' ? 'light' : 'dark';
  localStorage.setItem(THEME_KEY, next);
  document.documentElement.classList.add('theme-transition');
  applyTheme(next);
  setTimeout(() => document.documentElement.classList.remove('theme-transition'), 280);
}
window.toggleTheme = toggleTheme;

// ──────────────────────────────────────────────
// DATA STORE (mock backend)
// ──────────────────────────────────────────────
const DB = {
  get(key) {
    try { return JSON.parse(localStorage.getItem(`tripgo_${key}`)) || []; }
    catch { return []; }
  },
  set(key, val) {
    localStorage.setItem(`tripgo_${key}`, JSON.stringify(val));
  },
  push(key, item) {
    const arr = this.get(key);
    arr.push(item);
    this.set(key, arr);
    return item;
  },
  delete(key, id) {
    const arr = this.get(key).filter(i => i.id !== id);
    this.set(key, arr);
  },
  update(key, id, updates) {
    const arr = this.get(key).map(i => i.id === id ? { ...i, ...updates } : i);
    this.set(key, arr);
  }
};

// ──────────────────────────────────────────────
// SEED DATA
// ──────────────────────────────────────────────
const HOTELS_SEED = [
  {
    id: 'h1', name: 'Hotel Valencia Center', location: 'Valencia, Spain', rating: 8.7,
    reviews: 5988, label: 'Very Good', badge: 'Popular',
    price: 8900, currency: '₹',
    img: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600&auto=format&fit=crop&q=60',
    amenities: ['WiFi', 'Pool', 'Spa', 'Restaurant'], tags: ['city']
  },
  {
    id: 'h2', name: 'Hotel Santa Marta', location: 'Santa Marta, Colombia', rating: 9.0,
    reviews: 9088, label: 'Excellent', badge: 'Top Rated',
    price: 12400, currency: '₹',
    img: 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=600&auto=format&fit=crop&q=60',
    amenities: ['WiFi', 'Beach', 'Bar', 'Gym'], tags: ['beach', 'top']
  },
  {
    id: 'h3', name: 'Magic Natura Resort', location: 'Maldives', rating: 8.8,
    reviews: 7768, label: 'Excellent', badge: 'Scenic',
    price: 21500, currency: '₹',
    img: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=600&auto=format&fit=crop&q=60',
    amenities: ['WiFi', 'Overwater Villa', 'Diving', 'Spa'], tags: ['beach', 'luxury']
  },
  {
    id: 'h4', name: 'Hotel Tarik', location: 'Madrid, Spain', rating: 8.9,
    reviews: 6768, label: 'Outstanding', badge: 'City Stay',
    price: 7800, currency: '₹',
    img: 'https://images.unsplash.com/photo-1445019980597-93fa8acb246c?w=600&auto=format&fit=crop&q=60',
    amenities: ['WiFi', 'Rooftop Bar', 'Concierge', 'Gym'], tags: ['city', 'budget']
  },
  {
    id: 'h5', name: 'The Peninsula Bangkok', location: 'Bangkok, Thailand', rating: 9.3,
    reviews: 12100, label: 'Exceptional', badge: 'Luxury',
    price: 18900, currency: '₹',
    img: 'https://images.unsplash.com/photo-1561501900-3701fa6a0864?w=600&auto=format&fit=crop&q=60',
    amenities: ['WiFi', 'River View', 'Spa', 'Fine Dining'], tags: ['luxury', 'city', 'top']
  },
  {
    id: 'h6', name: 'Burj Al Arab', location: 'Dubai, UAE', rating: 9.5,
    reviews: 8345, label: 'Exceptional', badge: 'Iconic',
    price: 85000, currency: '₹',
    img: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=600&auto=format&fit=crop&q=60',
    amenities: ['Private Beach', 'Helipad', 'Butler', 'Spa'], tags: ['luxury', 'beach', 'top']
  },
  {
    id: 'h7', name: 'Alpine Retreat Lodge', location: 'Zermatt, Switzerland', rating: 9.2,
    reviews: 4321, label: 'Outstanding', badge: 'Mountain',
    price: 16500, currency: '₹',
    img: 'https://images.unsplash.com/photo-1502784444187-359ac186c5bb?w=600&auto=format&fit=crop&q=60',
    amenities: ['Ski-in', 'Fireplace', 'Sauna', 'Mountain View'], tags: ['luxury', 'top']
  },
  {
    id: 'h8', name: 'Backpacker\'s Cove Hostel', location: 'Goa, India', rating: 8.4,
    reviews: 2145, label: 'Very Good', badge: 'Budget',
    price: 1450, currency: '₹',
    img: 'https://images.unsplash.com/photo-1582719508461-905c673771fd?w=600&auto=format&fit=crop&q=60',
    amenities: ['WiFi', 'Common Kitchen', 'Beach 2 min', 'Lockers'], tags: ['beach', 'budget']
  },
  // ─── Asia ───
  { id: 'h9',  name: 'Sakura Boutique Tokyo',     location: 'Tokyo, Japan',         rating: 9.1, reviews: 6231,  label: 'Outstanding', badge: 'City Stay',  price: 14200, currency: '₹', img: 'https://images.unsplash.com/photo-1540541338287-41700207dee6?w=600&auto=format&fit=crop&q=60', amenities: ['Skytree View','WiFi','Onsen','Concierge'], tags: ['city','luxury'] },
  { id: 'h10', name: 'Marina Bay Skyline',         location: 'Singapore',            rating: 9.4, reviews: 11890, label: 'Exceptional', badge: 'Iconic',    price: 22500, currency: '₹', img: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600&auto=format&fit=crop&q=60', amenities: ['Infinity Pool','SkyBar','Spa','Gym'], tags: ['city','luxury','top'] },
  { id: 'h11', name: 'Kyoto Ryokan Heritage',      location: 'Kyoto, Japan',         rating: 9.3, reviews: 3210,  label: 'Outstanding', badge: 'Heritage',  price: 12800, currency: '₹', img: 'https://images.unsplash.com/photo-1528360983277-13d401cdc186?w=600&auto=format&fit=crop&q=60', amenities: ['Tatami','Onsen','Kaiseki','Garden'], tags: ['city','luxury'] },
  { id: 'h12', name: 'Bali Cliffside Villas',      location: 'Uluwatu, Bali',        rating: 9.2, reviews: 8456,  label: 'Outstanding', badge: 'Romantic',  price: 11500, currency: '₹', img: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600&auto=format&fit=crop&q=60', amenities: ['Private Pool','Ocean View','Spa','Yoga'], tags: ['beach','luxury','top'] },
  { id: 'h13', name: 'Hong Kong Harbour Towers',   location: 'Hong Kong',            rating: 8.9, reviews: 5678,  label: 'Outstanding', badge: 'City Stay', price: 17800, currency: '₹', img: 'https://images.unsplash.com/photo-1506665531195-3566af2b4dfa?w=600&auto=format&fit=crop&q=60', amenities: ['Harbour View','Pool','Gym','Bar'], tags: ['city','luxury'] },
  { id: 'h14', name: 'Phuket Beachfront Resort',   location: 'Phuket, Thailand',     rating: 8.7, reviews: 9870,  label: 'Excellent',   badge: 'Beach',     price: 6900,  currency: '₹', img: 'https://images.unsplash.com/photo-1455587734955-081b22074882?w=600&auto=format&fit=crop&q=60', amenities: ['Beachfront','Pool','Bar','Diving'], tags: ['beach'] },
  { id: 'h15', name: 'Seoul Gangnam Suites',        location: 'Seoul, South Korea',   rating: 9.0, reviews: 4321,  label: 'Outstanding', badge: 'City Stay', price: 10800, currency: '₹', img: 'https://images.unsplash.com/photo-1538229667526-c4c2cb56dc56?w=600&auto=format&fit=crop&q=60', amenities: ['WiFi','Spa','Gym','Rooftop'], tags: ['city'] },
  { id: 'h16', name: 'Hanoi Old Quarter Inn',      location: 'Hanoi, Vietnam',       rating: 8.6, reviews: 2890,  label: 'Very Good',   badge: 'Budget',    price: 2800,  currency: '₹', img: 'https://images.unsplash.com/photo-1580674684081-7617fbf3d745?w=600&auto=format&fit=crop&q=60', amenities: ['WiFi','Breakfast','Tours'], tags: ['city','budget'] },
  { id: 'h17', name: 'Krabi Lagoon Retreat',       location: 'Krabi, Thailand',      rating: 9.0, reviews: 6543,  label: 'Outstanding', badge: 'Scenic',    price: 8400,  currency: '₹', img: 'https://images.unsplash.com/photo-1540541338287-41700207dee6?w=600&auto=format&fit=crop&q=60', amenities: ['Lagoon','Pool','Spa','Bar'], tags: ['beach'] },
  { id: 'h18', name: 'Macau Grand Casino Hotel',   location: 'Macau',                rating: 8.8, reviews: 7654,  label: 'Excellent',   badge: 'Luxury',    price: 19500, currency: '₹', img: 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=600&auto=format&fit=crop&q=60', amenities: ['Casino','Spa','Pool','Fine Dining'], tags: ['city','luxury'] },

  // ─── India ───
  { id: 'h19', name: 'Taj Lake Palace',             location: 'Udaipur, India',       rating: 9.6, reviews: 14321, label: 'Exceptional', badge: 'Iconic',    price: 32500, currency: '₹', img: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600&auto=format&fit=crop&q=60', amenities: ['Lake View','Boat Transfer','Spa','Royal Dining'], tags: ['luxury','top'] },
  { id: 'h20', name: 'Goa Beach Shacks Hotel',     location: 'Goa, India',           rating: 8.5, reviews: 5234,  label: 'Very Good',   badge: 'Beach',     price: 3200,  currency: '₹', img: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=600&auto=format&fit=crop&q=60', amenities: ['Beach','Pool','Bar','WiFi'], tags: ['beach','budget'] },
  { id: 'h21', name: 'The Leela Mumbai',            location: 'Mumbai, India',        rating: 9.2, reviews: 9876,  label: 'Outstanding', badge: 'Luxury',    price: 18900, currency: '₹', img: 'https://images.unsplash.com/photo-1445019980597-93fa8acb246c?w=600&auto=format&fit=crop&q=60', amenities: ['Spa','Pool','5 Restaurants','Gym'], tags: ['city','luxury','top'] },
  { id: 'h22', name: 'Manali Snow Lodge',           location: 'Manali, India',        rating: 8.7, reviews: 3456,  label: 'Excellent',   badge: 'Mountain',  price: 4200,  currency: '₹', img: 'https://images.unsplash.com/photo-1601565414617-7d6011c2151b?w=600&auto=format&fit=crop&q=60', amenities: ['Fireplace','Mountain View','Trekking'], tags: ['budget'] },
  { id: 'h23', name: 'Kerala Backwater Houseboat', location: 'Alleppey, India',      rating: 9.1, reviews: 4567,  label: 'Outstanding', badge: 'Unique',    price: 7800,  currency: '₹', img: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=600&auto=format&fit=crop&q=60', amenities: ['Houseboat','Private Chef','AC','Tour'], tags: ['top'] },
  { id: 'h24', name: 'Jaipur Pink City Palace',    location: 'Jaipur, India',        rating: 9.0, reviews: 6789,  label: 'Outstanding', badge: 'Heritage',  price: 8900,  currency: '₹', img: 'https://images.unsplash.com/photo-1599661046289-e31897846e41?w=600&auto=format&fit=crop&q=60', amenities: ['Heritage','Pool','Cultural Tour','Spa'], tags: ['luxury'] },
  { id: 'h25', name: 'Darjeeling Tea Estate Stay', location: 'Darjeeling, India',    rating: 8.9, reviews: 2345,  label: 'Outstanding', badge: 'Scenic',    price: 5400,  currency: '₹', img: 'https://images.unsplash.com/photo-1544457070-4cd773b4d71e?w=600&auto=format&fit=crop&q=60', amenities: ['Tea Garden','Mountain View','Heritage'], tags: ['budget'] },
  { id: 'h26', name: 'Rishikesh Ganga Retreat',    location: 'Rishikesh, India',     rating: 8.8, reviews: 3210,  label: 'Excellent',   badge: 'Wellness',  price: 3800,  currency: '₹', img: 'https://images.unsplash.com/photo-1548013146-72479768bada?w=600&auto=format&fit=crop&q=60', amenities: ['Yoga','River View','Meditation','Vegan'], tags: ['budget'] },
  { id: 'h27', name: 'Andaman Coral Bay Resort',   location: 'Port Blair, India',    rating: 9.0, reviews: 2890,  label: 'Outstanding', badge: 'Beach',     price: 9200,  currency: '₹', img: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=600&auto=format&fit=crop&q=60', amenities: ['Beach','Diving','Pool','WiFi'], tags: ['beach'] },
  { id: 'h28', name: 'Coorg Coffee Plantation Inn',location: 'Coorg, India',         rating: 8.9, reviews: 1890,  label: 'Outstanding', badge: 'Eco',       price: 4900,  currency: '₹', img: 'https://images.unsplash.com/photo-1605649487212-47bdab064df7?w=600&auto=format&fit=crop&q=60', amenities: ['Plantation','Trek','Bonfire','Organic'], tags: ['budget'] },

  // ─── Europe ───
  { id: 'h29', name: 'Hotel Eiffel Grand Paris',    location: 'Paris, France',        rating: 9.3, reviews: 13456, label: 'Exceptional', badge: 'Iconic',    price: 21500, currency: '₹', img: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=600&auto=format&fit=crop&q=60', amenities: ['Eiffel View','Spa','Fine Dining','Concierge'], tags: ['city','luxury','top'] },
  { id: 'h30', name: 'Santorini Cliffside Suites', location: 'Santorini, Greece',    rating: 9.5, reviews: 8765,  label: 'Exceptional', badge: 'Romantic',  price: 19800, currency: '₹', img: 'https://images.unsplash.com/photo-1570077188670-e3a8d69ac5ff?w=600&auto=format&fit=crop&q=60', amenities: ['Caldera View','Infinity Pool','Spa','Sunset'], tags: ['beach','luxury','top'] },
  { id: 'h31', name: 'Roma Centro Boutique',        location: 'Rome, Italy',          rating: 9.0, reviews: 5432,  label: 'Outstanding', badge: 'Heritage',  price: 13800, currency: '₹', img: 'https://images.unsplash.com/photo-1525874684015-58379d421a52?w=600&auto=format&fit=crop&q=60', amenities: ['Rooftop','Spa','WiFi','Concierge'], tags: ['city','luxury'] },
  { id: 'h32', name: 'Amsterdam Canal House',       location: 'Amsterdam, Netherlands',rating: 8.9,reviews: 4567,  label: 'Outstanding', badge: 'Charming',  price: 11200, currency: '₹', img: 'https://images.unsplash.com/photo-1534351590666-13e3e96c5017?w=600&auto=format&fit=crop&q=60', amenities: ['Canal View','Bike Rental','Breakfast'], tags: ['city'] },
  { id: 'h33', name: 'Barcelona Beach Hotel',       location: 'Barcelona, Spain',     rating: 9.1, reviews: 7890,  label: 'Outstanding', badge: 'Beach',     price: 9800,  currency: '₹', img: 'https://images.unsplash.com/photo-1583422409516-2895a77efded?w=600&auto=format&fit=crop&q=60', amenities: ['Beach','Tapas Bar','Pool','Spa'], tags: ['beach','city'] },
  { id: 'h34', name: 'London Westminster Suites',   location: 'London, UK',           rating: 9.2, reviews: 9123,  label: 'Outstanding', badge: 'City Stay', price: 18500, currency: '₹', img: 'https://images.unsplash.com/photo-1529655683826-aba9b3e77383?w=600&auto=format&fit=crop&q=60', amenities: ['Thames View','Concierge','Gym','Bar'], tags: ['city','luxury','top'] },
  { id: 'h35', name: 'Iceland Northern Lights Hut', location: 'Reykjavik, Iceland',   rating: 9.4, reviews: 2345,  label: 'Exceptional', badge: 'Unique',    price: 16800, currency: '₹', img: 'https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=600&auto=format&fit=crop&q=60', amenities: ['Aurora View','Hot Tub','Glass Roof'], tags: ['top'] },
  { id: 'h36', name: 'Vienna Imperial Hotel',       location: 'Vienna, Austria',      rating: 9.0, reviews: 4321,  label: 'Outstanding', badge: 'Heritage',  price: 12400, currency: '₹', img: 'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=600&auto=format&fit=crop&q=60', amenities: ['Palace','Spa','Opera View','Concierge'], tags: ['city','luxury'] },
  { id: 'h37', name: 'Lisbon Tile Townhouse',       location: 'Lisbon, Portugal',     rating: 8.9, reviews: 3210,  label: 'Outstanding', badge: 'Charming',  price: 7600,  currency: '₹', img: 'https://images.unsplash.com/photo-1528127269322-539801943592?w=600&auto=format&fit=crop&q=60', amenities: ['Rooftop','Tram Stop','Breakfast'], tags: ['city','budget'] },
  { id: 'h38', name: 'Prague Old Town Stay',        location: 'Prague, Czechia',      rating: 8.8, reviews: 4567,  label: 'Excellent',   badge: 'Heritage',  price: 6800,  currency: '₹', img: 'https://images.unsplash.com/photo-1541849546-216549ae216d?w=600&auto=format&fit=crop&q=60', amenities: ['Castle View','Bar','WiFi'], tags: ['city','budget'] },

  // ─── Americas ───
  { id: 'h39', name: 'NYC Times Square Tower',      location: 'New York, USA',        rating: 9.0, reviews: 14567, label: 'Outstanding', badge: 'Iconic',    price: 24800, currency: '₹', img: 'https://images.unsplash.com/photo-1496442226666-8d4d0e62e6e9?w=600&auto=format&fit=crop&q=60', amenities: ['City View','Gym','Bar','Concierge'], tags: ['city','luxury','top'] },
  { id: 'h40', name: 'Miami South Beach Resort',    location: 'Miami, USA',           rating: 9.1, reviews: 8765,  label: 'Outstanding', badge: 'Beach',     price: 17200, currency: '₹', img: 'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=600&auto=format&fit=crop&q=60', amenities: ['Beach','Pool','Bar','Spa'], tags: ['beach','luxury'] },
  { id: 'h41', name: 'Vegas Strip Casino Tower',    location: 'Las Vegas, USA',       rating: 8.9, reviews: 12340, label: 'Outstanding', badge: 'Luxury',    price: 13500, currency: '₹', img: 'https://images.unsplash.com/photo-1605833556294-ea5c7a74f57d?w=600&auto=format&fit=crop&q=60', amenities: ['Casino','Pool','Show','Buffet'], tags: ['city','luxury'] },
  { id: 'h42', name: 'San Francisco Bay Lodge',     location: 'San Francisco, USA',   rating: 8.8, reviews: 5432,  label: 'Excellent',   badge: 'City Stay', price: 15800, currency: '₹', img: 'https://images.unsplash.com/photo-1521747116042-5a810fda9664?w=600&auto=format&fit=crop&q=60', amenities: ['Bay View','Gym','Bar','WiFi'], tags: ['city'] },
  { id: 'h43', name: 'Toronto Downtown Inn',        location: 'Toronto, Canada',      rating: 8.7, reviews: 4321,  label: 'Excellent',   badge: 'City Stay', price: 11200, currency: '₹', img: 'https://images.unsplash.com/photo-1498503182468-3b51cbb6cb24?w=600&auto=format&fit=crop&q=60', amenities: ['CN Tower View','Gym','Pool'], tags: ['city'] },
  { id: 'h44', name: 'Cancun All-Inclusive',        location: 'Cancun, Mexico',       rating: 9.0, reviews: 9876,  label: 'Outstanding', badge: 'Beach',     price: 13800, currency: '₹', img: 'https://images.unsplash.com/photo-1582719508461-905c673771fd?w=600&auto=format&fit=crop&q=60', amenities: ['All-Inclusive','Beach','Pool','5 Bars'], tags: ['beach','luxury'] },
  { id: 'h45', name: 'Rio Copacabana Suites',        location: 'Rio, Brazil',          rating: 8.9, reviews: 6789,  label: 'Outstanding', badge: 'Beach',     price: 9400,  currency: '₹', img: 'https://images.unsplash.com/photo-1483729558449-99ef09a8c325?w=600&auto=format&fit=crop&q=60', amenities: ['Beachfront','Samba Club','Pool'], tags: ['beach'] },
  { id: 'h46', name: 'Cusco Andes Boutique',        location: 'Cusco, Peru',          rating: 9.1, reviews: 3456,  label: 'Outstanding', badge: 'Heritage',  price: 7200,  currency: '₹', img: 'https://images.unsplash.com/photo-1531065208531-4036c0dba3ca?w=600&auto=format&fit=crop&q=60', amenities: ['Inca Trail','Heritage','Spa'], tags: ['top'] },
  { id: 'h47', name: 'Patagonia EcoCamp',           location: 'Torres del Paine, Chile',rating: 9.3,reviews: 2134, label: 'Outstanding', badge: 'Eco',       price: 12500, currency: '₹', img: 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=600&auto=format&fit=crop&q=60', amenities: ['Glamping','Hiking','Eco-Friendly'], tags: ['top'] },

  // ─── Middle East & Africa ───
  { id: 'h48', name: 'Marrakech Riad Palace',       location: 'Marrakech, Morocco',   rating: 9.2, reviews: 4567,  label: 'Outstanding', badge: 'Heritage',  price: 8200,  currency: '₹', img: 'https://images.unsplash.com/photo-1539020140153-e479b8c5b2f7?w=600&auto=format&fit=crop&q=60', amenities: ['Pool','Hammam','Rooftop','Souk Tour'], tags: ['luxury'] },
  { id: 'h49', name: 'Cape Town Table Mountain Inn',location: 'Cape Town, South Africa',rating: 9.1,reviews: 5678, label: 'Outstanding', badge: 'Scenic',    price: 9800,  currency: '₹', img: 'https://images.unsplash.com/photo-1580060839134-75a5edca2e99?w=600&auto=format&fit=crop&q=60', amenities: ['Mountain View','Pool','Safari Tours'], tags: ['top'] },
  { id: 'h50', name: 'Serengeti Safari Lodge',       location: 'Serengeti, Tanzania', rating: 9.5, reviews: 3210,  label: 'Exceptional', badge: 'Safari',    price: 28500, currency: '₹', img: 'https://images.unsplash.com/photo-1516426122078-c23e76319801?w=600&auto=format&fit=crop&q=60', amenities: ['Game Drives','Pool','Wildlife','Guides'], tags: ['luxury','top'] },
  { id: 'h51', name: 'Petra Bedouin Camp',           location: 'Petra, Jordan',        rating: 9.0, reviews: 2345,  label: 'Outstanding', badge: 'Unique',    price: 6800,  currency: '₹', img: 'https://images.unsplash.com/photo-1563889362352-b0492c224f62?w=600&auto=format&fit=crop&q=60', amenities: ['Desert','Camp Fire','Stargazing'], tags: ['budget'] },
  { id: 'h52', name: 'Doha Pearl Towers',            location: 'Doha, Qatar',          rating: 9.1, reviews: 4321,  label: 'Outstanding', badge: 'Luxury',    price: 21500, currency: '₹', img: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=600&auto=format&fit=crop&q=60', amenities: ['Pearl View','Spa','Pool','Fine Dining'], tags: ['city','luxury'] },
  { id: 'h53', name: 'Tel Aviv Beach Boutique',      location: 'Tel Aviv, Israel',     rating: 8.9, reviews: 3456,  label: 'Outstanding', badge: 'Beach',     price: 12500, currency: '₹', img: 'https://images.unsplash.com/photo-1518684079-3c830dcef090?w=600&auto=format&fit=crop&q=60', amenities: ['Beach','Rooftop','Bar','Bikes'], tags: ['beach','city'] },
  { id: 'h54', name: 'Zanzibar Spice Island Resort', location: 'Zanzibar, Tanzania',   rating: 9.2, reviews: 4123,  label: 'Outstanding', badge: 'Beach',     price: 14200, currency: '₹', img: 'https://images.unsplash.com/photo-1590523541543-0ed8d2e81e51?w=600&auto=format&fit=crop&q=60', amenities: ['Beach','Snorkel','Spa','Pool'], tags: ['beach','luxury'] },

  // ─── Oceania ───
  { id: 'h55', name: 'Sydney Harbour Hotel',         location: 'Sydney, Australia',    rating: 9.2, reviews: 8765,  label: 'Outstanding', badge: 'Iconic',    price: 19800, currency: '₹', img: 'https://images.unsplash.com/photo-1506973035872-a4ec16b8e8d9?w=600&auto=format&fit=crop&q=60', amenities: ['Opera View','Pool','Spa','Concierge'], tags: ['city','luxury','top'] },
  { id: 'h56', name: 'Queenstown Alpine Lodge',      location: 'Queenstown, NZ',       rating: 9.3, reviews: 5432,  label: 'Outstanding', badge: 'Mountain',  price: 14500, currency: '₹', img: 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=600&auto=format&fit=crop&q=60', amenities: ['Lake View','Ski','Hot Tub','Adventure'], tags: ['luxury'] },
  { id: 'h57', name: 'Fiji Overwater Bungalows',    location: 'Fiji Islands',         rating: 9.6, reviews: 3456,  label: 'Exceptional', badge: 'Romantic',  price: 32500, currency: '₹', img: 'https://images.unsplash.com/photo-1540541338287-41700207dee6?w=600&auto=format&fit=crop&q=60', amenities: ['Overwater','Snorkel','Spa','Private Deck'], tags: ['beach','luxury','top'] },
  { id: 'h58', name: 'Melbourne Laneway Boutique',  location: 'Melbourne, Australia', rating: 8.9, reviews: 4567,  label: 'Outstanding', badge: 'Charming',  price: 11800, currency: '₹', img: 'https://images.unsplash.com/photo-1545569310-c1ed3a52ea61?w=600&auto=format&fit=crop&q=60', amenities: ['Cafe Tour','Rooftop','WiFi','Bikes'], tags: ['city'] },
  { id: 'h59', name: 'Bora Bora Pearl Resort',       location: 'Bora Bora, Polynesia', rating: 9.7, reviews: 2890,  label: 'Exceptional', badge: 'Iconic',    price: 48500, currency: '₹', img: 'https://images.unsplash.com/photo-1573843981267-be1999ff37cd?w=600&auto=format&fit=crop&q=60', amenities: ['Lagoon','Overwater','Spa','Diving'], tags: ['beach','luxury','top'] },
  { id: 'h60', name: 'Auckland Skyline Stay',        location: 'Auckland, NZ',         rating: 8.8, reviews: 3210,  label: 'Excellent',   badge: 'City Stay', price: 10800, currency: '₹', img: 'https://images.unsplash.com/photo-1507699622108-4be3abd695ad?w=600&auto=format&fit=crop&q=60', amenities: ['Sky Tower View','Gym','Bar'], tags: ['city'] },
];

const DESTINATIONS_SEED = [
  { id: 'd1', name: 'Meghalaya', hotels: 734, avgPrice: 3890,
    img: 'https://images.unsplash.com/photo-1605649487212-47bdab064df7?w=600&auto=format&fit=crop&q=60' },
  { id: 'd2', name: 'Kashmir', hotels: 984, avgPrice: 5432,
    img: 'https://images.unsplash.com/photo-1566837945700-30057527ade0?w=600&auto=format&fit=crop&q=60' },
  { id: 'd3', name: 'Darjeeling', hotels: 898, avgPrice: 2356,
    img: 'https://images.unsplash.com/photo-1544457070-4cd773b4d71e?w=600&auto=format&fit=crop&q=60' },
  { id: 'd4', name: 'Goa', hotels: 1612, avgPrice: 4567,
    img: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=600&auto=format&fit=crop&q=60' },
];

const SUGGESTIONS = [
  'Maldives', 'Goa, India', 'Dubai, UAE', 'Bali, Indonesia',
  'Kashmir, India', 'Paris, France', 'Bangkok, Thailand', 'Madrid, Spain',
  'Darjeeling', 'Meghalaya', 'Manali', 'Coorg', 'Udaipur', 'Jaipur'
];

// Seed hotels if not already (re-seed when seed list changes — bump SEED_VERSION to force refresh)
const SEED_VERSION = 3;
{
  const existing = DB.get('hotels');
  const storedVersion = parseInt(localStorage.getItem('tripgo_seed_version') || '0', 10);
  const needsReseed =
    existing.length < HOTELS_SEED.length ||
    existing.some(h => !h.tags) ||
    storedVersion < SEED_VERSION;
  if (needsReseed) {
    DB.set('hotels', HOTELS_SEED);
    localStorage.setItem('tripgo_seed_version', String(SEED_VERSION));
  }
}
if (DB.get('destinations').length === 0) DB.set('destinations', DESTINATIONS_SEED);

// ──────────────────────────────────────────────
// VLOG SEED (open-source: YouTube embeds + noembed metadata)
// ──────────────────────────────────────────────
const VLOGS_SEED = [
  { id: 'PLOuZYwbmgZ4', title: 'Iceland — Land of Ice & Fire', category: 'nature' },
  { id: 'BHACKCNDMW8', title: 'Wild Scandinavia in 4K', category: 'wildlife' },
  { id: 'eRLJscAlk1M', title: 'Most Beautiful Places on Earth', category: 'nature' },
  { id: 'hlWiI4xVXKY', title: 'Switzerland Alps Drone', category: 'mountains' },
  { id: '2Vv-BfVoq4g', title: 'Maldives Paradise Beaches', category: 'beaches' },
  { id: 'd0tU18Ybcvk', title: 'Tokyo Night Walk', category: 'cities' },
  { id: 'PLsreHr9p8Dh', title: 'Norwegian Fjords', category: 'mountains' },
  { id: 'gbcVZgO4n4E', title: 'African Safari Wildlife', category: 'wildlife' },
  { id: 'Scxs7L0vhZ4', title: 'New York City 4K Tour', category: 'cities' },
  { id: 'qFkNATtc3mc', title: 'Tropical Bali Escape', category: 'beaches' },
  { id: '6v2L2UGZJAM', title: 'Yosemite National Park', category: 'nature' },
  { id: 'Yr_9PE6xy4Q', title: 'Himalayan Expedition', category: 'mountains' },
];

// ──────────────────────────────────────────────
// FLIGHTS SEED
// ──────────────────────────────────────────────
const FLIGHTS_SEED = [
  { id: 'f1',  airline: 'Air India',     code: 'AI 101',  from: 'Delhi (DEL)',     to: 'New York (JFK)',     fromCode: 'DEL', toCode: 'JFK', depart: '02:30', arrive: '08:15', duration: '15h 45m', stops: 'Non-stop', class: 'Economy',  price: 64500, logo: '✈️', tags: ['nonstop','intl'] },
  { id: 'f2',  airline: 'Emirates',      code: 'EK 511',  from: 'Mumbai (BOM)',    to: 'Dubai (DXB)',        fromCode: 'BOM', toCode: 'DXB', depart: '04:25', arrive: '06:10', duration: '3h 15m',  stops: 'Non-stop', class: 'Economy',  price: 18900, logo: '🛫', tags: ['nonstop','intl','cheap'] },
  { id: 'f3',  airline: 'Singapore Airlines', code: 'SQ 423', from: 'Bengaluru (BLR)', to: 'Singapore (SIN)', fromCode: 'BLR', toCode: 'SIN', depart: '23:55', arrive: '07:20', duration: '4h 25m', stops: 'Non-stop', class: 'Business', price: 56400, logo: '🛬', tags: ['nonstop','intl','business'] },
  { id: 'f4',  airline: 'IndiGo',        code: '6E 2031', from: 'Delhi (DEL)',     to: 'Goa (GOI)',          fromCode: 'DEL', toCode: 'GOI', depart: '06:15', arrive: '08:45', duration: '2h 30m',  stops: 'Non-stop', class: 'Economy',  price: 4500,  logo: '🛩️', tags: ['nonstop','domestic','cheap'] },
  { id: 'f5',  airline: 'Vistara',       code: 'UK 945',  from: 'Mumbai (BOM)',    to: 'Bangkok (BKK)',      fromCode: 'BOM', toCode: 'BKK', depart: '13:20', arrive: '19:10', duration: '4h 20m',  stops: 'Non-stop', class: 'Premium',  price: 22800, logo: '🛫', tags: ['nonstop','intl'] },
  { id: 'f6',  airline: 'Qatar Airways', code: 'QR 555',  from: 'Delhi (DEL)',     to: 'Paris (CDG)',        fromCode: 'DEL', toCode: 'CDG', depart: '02:50', arrive: '13:40', duration: '12h 50m', stops: '1 stop',   class: 'Economy',  price: 38500, logo: '✈️', tags: ['onestop','intl'] },
  { id: 'f7',  airline: 'British Airways', code: 'BA 138', from: 'Mumbai (BOM)',   to: 'London (LHR)',       fromCode: 'BOM', toCode: 'LHR', depart: '13:15', arrive: '18:25', duration: '9h 40m',  stops: 'Non-stop', class: 'Economy',  price: 45200, logo: '🛬', tags: ['nonstop','intl'] },
  { id: 'f8',  airline: 'IndiGo',        code: '6E 5152', from: 'Bengaluru (BLR)', to: 'Delhi (DEL)',        fromCode: 'BLR', toCode: 'DEL', depart: '07:40', arrive: '10:25', duration: '2h 45m',  stops: 'Non-stop', class: 'Economy',  price: 5200,  logo: '🛩️', tags: ['nonstop','domestic','cheap'] },
  { id: 'f9',  airline: 'Air France',    code: 'AF 217',  from: 'Delhi (DEL)',     to: 'Tokyo (NRT)',        fromCode: 'DEL', toCode: 'NRT', depart: '10:30', arrive: '07:15', duration: '14h 15m', stops: '1 stop',   class: 'Premium',  price: 58900, logo: '✈️', tags: ['onestop','intl'] },
  { id: 'f10', airline: 'Lufthansa',     code: 'LH 761',  from: 'Bengaluru (BLR)', to: 'Frankfurt (FRA)',    fromCode: 'BLR', toCode: 'FRA', depart: '03:10', arrive: '08:25', duration: '9h 45m',  stops: 'Non-stop', class: 'Business', price: 72500, logo: '🛫', tags: ['nonstop','intl','business'] },
  { id: 'f11', airline: 'Thai Airways',  code: 'TG 316',  from: 'Kolkata (CCU)',   to: 'Bangkok (BKK)',      fromCode: 'CCU', toCode: 'BKK', depart: '12:40', arrive: '17:55', duration: '2h 45m',  stops: 'Non-stop', class: 'Economy',  price: 16500, logo: '🛬', tags: ['nonstop','intl','cheap'] },
  { id: 'f12', airline: 'SpiceJet',      code: 'SG 8709', from: 'Hyderabad (HYD)', to: 'Mumbai (BOM)',       fromCode: 'HYD', toCode: 'BOM', depart: '08:50', arrive: '10:15', duration: '1h 25m',  stops: 'Non-stop', class: 'Economy',  price: 3800,  logo: '🛩️', tags: ['nonstop','domestic','cheap'] },
  { id: 'f13', airline: 'Cathay Pacific',code: 'CX 698',  from: 'Mumbai (BOM)',    to: 'Hong Kong (HKG)',    fromCode: 'BOM', toCode: 'HKG', depart: '23:25', arrive: '07:40', duration: '5h 45m',  stops: 'Non-stop', class: 'Economy',  price: 28500, logo: '✈️', tags: ['nonstop','intl'] },
  { id: 'f14', airline: 'Etihad Airways',code: 'EY 217',  from: 'Chennai (MAA)',   to: 'Abu Dhabi (AUH)',    fromCode: 'MAA', toCode: 'AUH', depart: '04:00', arrive: '06:25', duration: '4h 25m',  stops: 'Non-stop', class: 'Premium',  price: 19800, logo: '🛫', tags: ['nonstop','intl'] },
  { id: 'f15', airline: 'Air India',     code: 'AI 173',  from: 'Delhi (DEL)',     to: 'San Francisco (SFO)',fromCode: 'DEL', toCode: 'SFO', depart: '04:30', arrive: '08:50', duration: '17h 20m', stops: 'Non-stop', class: 'Economy',  price: 78500, logo: '🛬', tags: ['nonstop','intl'] },
  { id: 'f16', airline: 'IndiGo',        code: '6E 6202', from: 'Delhi (DEL)',     to: 'Srinagar (SXR)',     fromCode: 'DEL', toCode: 'SXR', depart: '06:00', arrive: '07:30', duration: '1h 30m',  stops: 'Non-stop', class: 'Economy',  price: 4200,  logo: '🛩️', tags: ['nonstop','domestic','cheap'] },
  { id: 'f17', airline: 'KLM',           code: 'KL 872',  from: 'Mumbai (BOM)',    to: 'Amsterdam (AMS)',    fromCode: 'BOM', toCode: 'AMS', depart: '02:15', arrive: '07:30', duration: '9h 45m',  stops: 'Non-stop', class: 'Economy',  price: 41200, logo: '✈️', tags: ['nonstop','intl'] },
  { id: 'f18', airline: 'Qantas',        code: 'QF 68',   from: 'Bengaluru (BLR)', to: 'Sydney (SYD)',       fromCode: 'BLR', toCode: 'SYD', depart: '23:55', arrive: '17:20', duration: '12h 25m', stops: '1 stop',   class: 'Business', price: 88500, logo: '🛫', tags: ['onestop','intl','business'] },
  { id: 'f19', airline: 'Air Asia',      code: 'I5 1763', from: 'Kolkata (CCU)',   to: 'Kuala Lumpur (KUL)', fromCode: 'CCU', toCode: 'KUL', depart: '14:30', arrive: '21:45', duration: '4h 15m',  stops: 'Non-stop', class: 'Economy',  price: 12800, logo: '🛬', tags: ['nonstop','intl','cheap'] },
  { id: 'f20', airline: 'Vistara',       code: 'UK 813',  from: 'Mumbai (BOM)',    to: 'Delhi (DEL)',        fromCode: 'BOM', toCode: 'DEL', depart: '07:10', arrive: '09:25', duration: '2h 15m',  stops: 'Non-stop', class: 'Premium',  price: 6800,  logo: '🛩️', tags: ['nonstop','domestic'] },
];

// ──────────────────────────────────────────────
// TRIP PACKAGES SEED
// ──────────────────────────────────────────────
const TRIPS_SEED = [
  { id: 't1',  name: 'Magical Maldives Escape',     destination: 'Maldives',           days: 5, nights: 4,  price: 89500, originalPrice: 110000, rating: 9.4, type: 'Beach',     img: 'https://images.unsplash.com/photo-1573843981267-be1999ff37cd?w=600&auto=format&fit=crop&q=60', includes: ['Flights','5★ Resort','All Meals','Snorkeling','Airport Transfers'], itinerary: ['Arrive Malé, transfer to resort','Snorkeling & Dolphin Cruise','Spa & Beach Day','Sandbank Picnic','Departure'] },
  { id: 't2',  name: 'European Trio: Paris-Rome-London', destination: 'Europe',         days: 9, nights: 8,  price: 145000, originalPrice: 175000, rating: 9.3, type: 'City',      img: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?w=600&auto=format&fit=crop&q=60', includes: ['Flights','4★ Hotels','Eurail Pass','Guided Tours','Breakfast'], itinerary: ['Paris - Eiffel & Louvre','Versailles Day Trip','Train to Rome','Colosseum & Vatican','Florence Day Trip','Train to London','London Eye & Tower','Stonehenge','Departure'] },
  { id: 't3',  name: 'Bali Honeymoon Bliss',         destination: 'Bali, Indonesia',    days: 6, nights: 5,  price: 68500, originalPrice: 85000,  rating: 9.5, type: 'Romantic',  img: 'https://images.unsplash.com/photo-1537953773345-d172ccf13cf1?w=600&auto=format&fit=crop&q=60', includes: ['Flights','Private Villa','Couple Spa','Candlelit Dinner','Tours'], itinerary: ['Arrive Denpasar','Ubud Rice Terraces','Volcano Sunrise Trek','Beach Day Seminyak','Uluwatu Temple','Departure'] },
  { id: 't4',  name: 'Kashmir Valley Adventure',     destination: 'Kashmir, India',     days: 7, nights: 6,  price: 38500, originalPrice: 48000,  rating: 9.2, type: 'Mountain',  img: 'https://images.unsplash.com/photo-1566837945700-30057527ade0?w=600&auto=format&fit=crop&q=60', includes: ['Flights','Houseboat','SUV','Gondola','All Meals'], itinerary: ['Srinagar Houseboat','Gulmarg Gondola','Pahalgam Valleys','Sonmarg Glacier','Shikara Ride','Mughal Gardens','Departure'] },
  { id: 't5',  name: 'Dubai Desert & Skyline',       destination: 'Dubai, UAE',         days: 5, nights: 4,  price: 62500, originalPrice: 78000,  rating: 9.0, type: 'Luxury',    img: 'https://images.unsplash.com/photo-1512453979798-5ea266f8880c?w=600&auto=format&fit=crop&q=60', includes: ['Flights','5★ Hotel','Burj Khalifa','Desert Safari','Dhow Cruise'], itinerary: ['Arrive Dubai','City Tour & Burj Khalifa','Desert Safari','Atlantis & Aquaventure','Dhow Cruise & Departure'] },
  { id: 't6',  name: 'Thailand Beach Hopper',        destination: 'Thailand',           days: 8, nights: 7,  price: 54200, originalPrice: 68000,  rating: 9.1, type: 'Beach',     img: 'https://images.unsplash.com/photo-1455587734955-081b22074882?w=600&auto=format&fit=crop&q=60', includes: ['Flights','Beach Resorts','Island Hopping','Thai Massage','Speedboat'], itinerary: ['Bangkok Temples','Phuket Beach','Phi Phi Islands','James Bond Island','Krabi Caves','Railay Beach','Tiger Cave Temple','Departure'] },
  { id: 't7',  name: 'Japan Cherry Blossom',         destination: 'Japan',              days: 8, nights: 7,  price: 128500, originalPrice: 155000, rating: 9.6, type: 'Cultural',  img: 'https://images.unsplash.com/photo-1528360983277-13d401cdc186?w=600&auto=format&fit=crop&q=60', includes: ['Flights','Ryokan Stay','JR Pass','Tea Ceremony','Mt Fuji Tour'], itinerary: ['Tokyo Arrival','Asakusa & Skytree','Mt Fuji Day Tour','Bullet Train Kyoto','Fushimi Inari','Arashiyama Bamboo','Osaka Day Trip','Departure'] },
  { id: 't8',  name: 'Kerala Backwater Bliss',       destination: 'Kerala, India',      days: 6, nights: 5,  price: 28500, originalPrice: 36000,  rating: 9.0, type: 'Nature',    img: 'https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?w=600&auto=format&fit=crop&q=60', includes: ['AC Train','Houseboat','Spice Tour','Ayurveda','All Meals'], itinerary: ['Kochi Heritage','Munnar Tea Estates','Thekkady Wildlife','Alleppey Houseboat','Kovalam Beach','Departure'] },
  { id: 't9',  name: 'Switzerland Alps Express',     destination: 'Switzerland',        days: 7, nights: 6,  price: 165000, originalPrice: 195000, rating: 9.7, type: 'Mountain',  img: 'https://images.unsplash.com/photo-1502784444187-359ac186c5bb?w=600&auto=format&fit=crop&q=60', includes: ['Flights','Swiss Pass','Glacier Train','Cable Cars','4★ Hotels'], itinerary: ['Zurich Arrival','Lucerne & Mt Titlis','Interlaken Adventure','Jungfraujoch','Zermatt Matterhorn','Glacier Express to St Moritz','Departure'] },
  { id: 't10', name: 'Singapore-Malaysia Combo',     destination: 'SE Asia',            days: 6, nights: 5,  price: 48500, originalPrice: 62000,  rating: 8.9, type: 'City',      img: 'https://images.unsplash.com/photo-1538229667526-c4c2cb56dc56?w=600&auto=format&fit=crop&q=60', includes: ['Flights','Hotels','Universal Studios','Sentosa','Genting'], itinerary: ['Singapore Marina Bay','Universal Studios','Sentosa Island','KL Twin Towers','Genting Highlands','Departure'] },
  { id: 't11', name: 'New Zealand Adventure',        destination: 'New Zealand',        days: 10, nights: 9, price: 198000, originalPrice: 235000, rating: 9.5, type: 'Adventure', img: 'https://images.unsplash.com/photo-1469854523086-cc02fe5d8800?w=600&auto=format&fit=crop&q=60', includes: ['Flights','SUV Rental','Bungee Jump','Helicopter','Lord of the Rings Tour'], itinerary: ['Auckland','Hobbiton','Rotorua Geysers','Wellington','Ferry to South Island','Queenstown Adrenaline','Milford Sound','Glaciers','Christchurch','Departure'] },
  { id: 't12', name: 'Goa Weekend Getaway',          destination: 'Goa, India',         days: 3, nights: 2,  price: 14500, originalPrice: 19000,  rating: 8.7, type: 'Beach',     img: 'https://images.unsplash.com/photo-1512343879784-a960bf40e7f2?w=600&auto=format&fit=crop&q=60', includes: ['Flights','Beach Resort','Water Sports','Cruise','Breakfast'], itinerary: ['Arrive North Goa','Beach Hop & Water Sports','Sunset Cruise & Departure'] },
  { id: 't13', name: 'African Safari Expedition',    destination: 'Tanzania & Kenya',   days: 9, nights: 8,  price: 245000, originalPrice: 295000, rating: 9.6, type: 'Wildlife',  img: 'https://images.unsplash.com/photo-1516426122078-c23e76319801?w=600&auto=format&fit=crop&q=60', includes: ['Flights','Luxury Lodge','Game Drives','Hot Air Balloon','All Meals'], itinerary: ['Nairobi Arrival','Masai Mara Safari','Hot Air Balloon','Cross to Serengeti','Big Five Game Drives','Ngorongoro Crater','Lake Manyara','Zanzibar Beach','Departure'] },
  { id: 't14', name: 'Iceland Northern Lights',      destination: 'Iceland',            days: 6, nights: 5,  price: 142000, originalPrice: 170000, rating: 9.4, type: 'Nature',    img: 'https://images.unsplash.com/photo-1531366936337-7c912a4589a7?w=600&auto=format&fit=crop&q=60', includes: ['Flights','Glass Igloo','Aurora Tours','Blue Lagoon','Glacier Hike'], itinerary: ['Reykjavik','Golden Circle','Aurora Hunt','South Coast Waterfalls','Glacier Hike & Ice Cave','Blue Lagoon & Departure'] },
  { id: 't15', name: 'Andaman Island Hopper',        destination: 'Andaman, India',     days: 5, nights: 4,  price: 32500, originalPrice: 42000,  rating: 9.0, type: 'Beach',     img: 'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=600&auto=format&fit=crop&q=60', includes: ['Flights','Beach Resort','Scuba','Ferry','All Meals'], itinerary: ['Port Blair Arrival','Cellular Jail','Havelock Island','Radhanagar Beach','Neil Island & Departure'] },
];

if (DB.get('flights').length < FLIGHTS_SEED.length) DB.set('flights', FLIGHTS_SEED);
if (DB.get('trips').length < TRIPS_SEED.length) DB.set('trips', TRIPS_SEED);

// ──────────────────────────────────────────────
// NAVBAR SCROLL
// ──────────────────────────────────────────────
window.addEventListener('scroll', () => {
  document.getElementById('navbar')?.classList.toggle('scrolled', window.scrollY > 60);
});

// ──────────────────────────────────────────────
// PARTICLES
// ──────────────────────────────────────────────
(function spawnParticles() {
  const container = document.getElementById('particles');
  if (!container) return;
  for (let i = 0; i < 18; i++) {
    const p = document.createElement('div');
    p.className = 'particle';
    const size = Math.random() * 60 + 20;
    p.style.cssText = `
      width:${size}px; height:${size}px;
      left:${Math.random()*100}%; top:${Math.random()*100}%;
      animation-duration:${8 + Math.random()*10}s;
      animation-delay:${Math.random()*6}s;
    `;
    container.appendChild(p);
  }
})();

// ──────────────────────────────────────────────
// RENDER HOTELS
// ──────────────────────────────────────────────
// Currency conversion (relative to base ₹ INR)
const CURRENCY_RATES = { INR: { rate: 1, symbol: '₹' }, USD: { rate: 0.012, symbol: '$' }, EUR: { rate: 0.011, symbol: '€' }, GBP: { rate: 0.0095, symbol: '£' } };
let CURRENT_CURRENCY = localStorage.getItem('tripgo_currency') || 'INR';
let HOTELS_VIEW = []; // current filtered/sorted view
let ACTIVE_FILTER = 'all';
let ACTIVE_SORT = 'recommended';

function fmtPrice(priceINR) {
  const c = CURRENCY_RATES[CURRENT_CURRENCY] || CURRENCY_RATES.INR;
  const v = Math.round(priceINR * c.rate);
  return `${c.symbol}${v.toLocaleString()}`;
}

function changeCurrency(code) {
  CURRENT_CURRENCY = code;
  localStorage.setItem('tripgo_currency', code);
  renderHotels(HOTELS_VIEW.length ? HOTELS_VIEW : DB.get('hotels'));
  showToast(`Currency switched to ${code}`);
}

const HOTEL_PAGE_SIZE = 8;
let HOTELS_VISIBLE = HOTEL_PAGE_SIZE;

function renderHotels(hotels, resetPage = true) {
  HOTELS_VIEW = hotels;
  if (resetPage) HOTELS_VISIBLE = HOTEL_PAGE_SIZE;
  const grid = document.getElementById('hotelsGrid');
  const empty = document.getElementById('emptyState');
  const moreWrap = document.getElementById('viewMoreWrap');
  if (!grid) return;
  if (!hotels.length) {
    grid.innerHTML = '';
    if (empty) empty.style.display = 'block';
    if (moreWrap) moreWrap.style.display = 'none';
    return;
  }
  if (empty) empty.style.display = 'none';
  const slice = hotels.slice(0, HOTELS_VISIBLE);
  // Toggle View More button
  if (moreWrap) {
    if (hotels.length > HOTELS_VISIBLE) {
      moreWrap.style.display = 'flex';
      const remaining = hotels.length - HOTELS_VISIBLE;
      const cnt = document.getElementById('viewMoreCount');
      if (cnt) cnt.textContent = `Showing ${HOTELS_VISIBLE} of ${hotels.length} hotels`;
    } else {
      moreWrap.style.display = 'none';
    }
  }
  grid.innerHTML = slice.map(h => `
    <div class="hotel-card fade-in" data-id="${h.id}">
      <div class="card-img" style="background-image:url('${h.img}')">
        ${h.badge ? `<span class="card-badge">${h.badge}</span>` : ''}
        <button class="card-fav ${isFaved(h.id) ? 'faved' : ''}" onclick="toggleFav('${h.id}', this)" title="Save">
          <i class="fa-${isFaved(h.id) ? 'solid' : 'regular'} fa-heart"></i>
        </button>
      </div>
      <div class="card-body">
        <p class="card-location"><i class="fa-solid fa-location-dot"></i> ${h.location}</p>
        <h3 class="card-name">${h.name}</h3>
        <div class="card-rating">
          <span class="rating-badge">${h.rating}</span>
          <span class="rating-label">${h.label}</span>
          <span class="rating-count">(${h.reviews.toLocaleString()} reviews)</span>
        </div>
        <div class="card-amenities">
          ${(h.amenities || []).slice(0, 3).map(a => `<span class="amenity-tag">${a}</span>`).join('')}
        </div>
        <div class="card-footer">
          <div class="card-price">
            <div class="price-label">From</div>
            <div><span class="price-value">${fmtPrice(h.price)}</span> <span class="price-per">/ night</span></div>
          </div>
          <button class="btn-book" onclick="openBooking('${h.id}')">Book Now</button>
        </div>
      </div>
    </div>
  `).join('');
  observeFadeIn();
  updateFavCount();
}

function loadMoreHotels() {
  HOTELS_VISIBLE += HOTEL_PAGE_SIZE;
  renderHotels(HOTELS_VIEW, false);
  // Smooth-scroll the newly revealed cards into view
  setTimeout(() => {
    const cards = document.querySelectorAll('#hotelsGrid .hotel-card');
    const target = cards[Math.max(0, HOTELS_VISIBLE - HOTEL_PAGE_SIZE)];
    if (target) target.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, 60);
}

function applyFilterSort() {
  let list = DB.get('hotels');
  if (ACTIVE_FILTER !== 'all') {
    list = list.filter(h => (h.tags || []).includes(ACTIVE_FILTER));
  }
  switch (ACTIVE_SORT) {
    case 'price-asc': list = [...list].sort((a, b) => a.price - b.price); break;
    case 'price-desc': list = [...list].sort((a, b) => b.price - a.price); break;
    case 'rating': list = [...list].sort((a, b) => b.rating - a.rating); break;
    case 'reviews': list = [...list].sort((a, b) => b.reviews - a.reviews); break;
  }
  renderHotels(list);
}

function filterHotels(filter, btn) {
  ACTIVE_FILTER = filter;
  document.querySelectorAll('.fchip').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  applyFilterSort();
}

function sortHotels(sort) {
  ACTIVE_SORT = sort;
  applyFilterSort();
}

function resetHotels() {
  ACTIVE_FILTER = 'all'; ACTIVE_SORT = 'recommended';
  document.querySelectorAll('.fchip').forEach(b => b.classList.toggle('active', b.dataset.filter === 'all'));
  const ss = document.getElementById('sortSelect'); if (ss) ss.value = 'recommended';
  renderHotels(DB.get('hotels'));
  showToast('Filters reset');
}

function quickSearch(term) {
  const input = document.getElementById('destInput');
  if (input) input.value = term;
  handleSearch();
}

// ──────────────────────────────────────────────
// RENDER INDIA DESTINATIONS
// ──────────────────────────────────────────────
function renderDestinations(dests) {
  const grid = document.getElementById('indiaGrid');
  if (!grid) return;
  grid.innerHTML = dests.map(d => `
    <div class="dest-card fade-in" onclick="showToast('Exploring ${d.name}...')">
      <div class="dest-img" style="background-image:url('${d.img}')"></div>
      <div class="dest-overlay">
        <div class="dest-name">${d.name}</div>
        <div class="dest-hotels">${d.hotels} Hotels</div>
        <div class="dest-price">Avg ₹${d.avgPrice.toLocaleString()} / night</div>
      </div>
    </div>
  `).join('');
  observeFadeIn();
}

// ──────────────────────────────────────────────
// FAVORITES
// ──────────────────────────────────────────────
function isFaved(id) { return (DB.get('favorites') || []).includes(id); }
function toggleFav(id, btn) {
  let favs = DB.get('favorites') || [];
  if (favs.includes(id)) {
    favs = favs.filter(f => f !== id);
    btn.innerHTML = '<i class="fa-regular fa-heart"></i>';
    btn.classList.remove('faved');
    showToast('Removed from Favorites');
  } else {
    favs.push(id);
    btn.innerHTML = '<i class="fa-solid fa-heart"></i>';
    btn.classList.add('faved');
    showToast('Saved to Favorites ♥');
  }
  DB.set('favorites', favs);
}

// ──────────────────────────────────────────────
// SEARCH
// ──────────────────────────────────────────────
function showSuggestions(val) {
  const box = document.getElementById('suggestions');
  if (!val || val.length < 2) { box.style.display = 'none'; return; }
  const matches = SUGGESTIONS.filter(s => s.toLowerCase().includes(val.toLowerCase()));
  if (!matches.length) { box.style.display = 'none'; return; }
  box.innerHTML = matches.slice(0, 5).map(m =>
    `<div class="suggestion-item" onclick="selectSuggestion('${m}')">
      <i class="fa-solid fa-location-dot"></i> ${m}
    </div>`
  ).join('');
  box.style.display = 'block';
}
function selectSuggestion(val) {
  document.getElementById('destInput').value = val;
  document.getElementById('suggestions').style.display = 'none';
}
document.addEventListener('click', e => {
  if (!e.target.closest('.sfield')) {
    const s = document.getElementById('suggestions');
    if (s) s.style.display = 'none';
  }
});

function handleSearch() {
  const dest = document.getElementById('destInput').value.trim();
  const checkin = document.getElementById('checkin').value;
  const checkout = document.getElementById('checkout').value;
  const guests = document.getElementById('guests').value;

  if (!dest) { showToast('Please enter a destination'); return; }
  if (!checkin || !checkout) { showToast('Please select check-in and check-out dates'); return; }
  if (new Date(checkin) >= new Date(checkout)) { showToast('Check-out must be after check-in'); return; }

  // Log search to backend
  DB.push('searches', {
    id: Date.now().toString(),
    dest, checkin, checkout, guests,
    timestamp: new Date().toISOString()
  });

  showToast(`🔍 Searching ${dest} for ${guests} guest(s)...`);

  // Filter displayed hotels
  const hotels = DB.get('hotels');
  const filtered = dest ? hotels.filter(h =>
    h.location.toLowerCase().includes(dest.toLowerCase()) ||
    h.name.toLowerCase().includes(dest.toLowerCase())
  ) : hotels;

  setTimeout(() => {
    if (filtered.length > 0) {
      renderHotels(filtered);
      document.getElementById('hotels-section').scrollIntoView({ behavior: 'smooth', block: 'start' });
      showToast(`Found ${filtered.length} result(s) for "${dest}"`);
    } else {
      renderHotels(hotels); // show all if no match
      document.getElementById('hotels-section').scrollIntoView({ behavior: 'smooth', block: 'start' });
      showToast(`No exact matches. Showing all hotels.`);
    }
  }, 800);
}

function setTab(btn, type) {
  document.querySelectorAll('.stab').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
}

// ──────────────────────────────────────────────
// BOOKING
// ──────────────────────────────────────────────
let activeHotelId = null;
function openBooking(hotelId) {
  const hotel = DB.get('hotels').find(h => h.id === hotelId);
  if (!hotel) return;
  activeHotelId = hotelId;
  document.getElementById('bookingHotelName').textContent = hotel.name;
  document.getElementById('bookingHotelLocation').textContent = hotel.location;
  document.getElementById('bookingPrice').textContent = fmtPrice(hotel.price);
  openModal('bookingModal');
}

function confirmBooking() {
  const name = document.getElementById('bkName').value.trim();
  const email = document.getElementById('bkEmail').value.trim();
  const checkin = document.getElementById('bkCheckin').value;
  const checkout = document.getElementById('bkCheckout').value;
  const guests = document.getElementById('bkGuests').value;

  if (!name || !email || !checkin || !checkout) {
    showToast('Please fill all fields'); return;
  }
  if (!email.includes('@')) { showToast('Please enter a valid email'); return; }

  const hotel = DB.get('hotels').find(h => h.id === activeHotelId);
  const nights = Math.max(1, (new Date(checkout) - new Date(checkin)) / 86400000);
  const total = hotel ? hotel.price * nights : 0;

  const booking = DB.push('bookings', {
    id: `BK${Date.now()}`,
    hotelId: activeHotelId, hotelName: hotel?.name, location: hotel?.location,
    guestName: name, email, checkin, checkout, guests: parseInt(guests),
    nights, total, currency: hotel?.currency || '₹',
    status: 'confirmed',
    bookedAt: new Date().toISOString()
  });

  closeModal('bookingModal');
  showToast(`✅ Booking confirmed! ID: ${booking.id}`);
  document.getElementById('bkName').value = '';
  document.getElementById('bkEmail').value = '';
  document.getElementById('bkCheckin').value = '';
  document.getElementById('bkCheckout').value = '';
}

// ──────────────────────────────────────────────
// AUTH
// ──────────────────────────────────────────────
function handleLogin() {
  const email = document.getElementById('loginEmail').value.trim();
  const pwd = document.getElementById('loginPwd').value;
  if (!email || !pwd) { showToast('Please enter email and password'); return; }

  const users = DB.get('users');
  const user = users.find(u => u.email === email && u.password === pwd);
  if (user) {
    DB.set('currentUser', user);
    closeModal('loginModal');
    showToast(`Welcome back, ${user.name}! 👋`);
  } else {
    showToast('Invalid credentials. Try signing up first.');
  }
}

function handleRegister() {
  const name = document.getElementById('regName').value.trim();
  const email = document.getElementById('regEmail').value.trim();
  const pwd = document.getElementById('regPwd').value;
  if (!name || !email || !pwd) { showToast('Please fill all fields'); return; }
  if (!email.includes('@')) { showToast('Enter a valid email'); return; }
  if (pwd.length < 6) { showToast('Password must be at least 6 characters'); return; }

  const users = DB.get('users');
  if (users.find(u => u.email === email)) { showToast('Account already exists. Sign in.'); return; }

  const user = { id: Date.now().toString(), name, email, password: pwd, joinedAt: new Date().toISOString() };
  DB.push('users', user);
  DB.set('currentUser', user);
  closeModal('registerModal');
  showToast(`Account created! Welcome, ${name} 🎉`);
}

// ──────────────────────────────────────────────
// MODAL HELPERS
// ──────────────────────────────────────────────
function openModal(id) { document.getElementById(id).classList.add('open'); }
function closeModal(id) { document.getElementById(id).classList.remove('open'); }
function closeModalOut(e, id) { if (e.target.id === id) closeModal(id); }

// ──────────────────────────────────────────────
// TOAST
// ──────────────────────────────────────────────
let toastTimer;
function showToast(msg) {
  const t = document.getElementById('toast');
  t.textContent = msg; t.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove('show'), 3200);
}

// ──────────────────────────────────────────────
// MOBILE MENU
// ──────────────────────────────────────────────
function toggleMobileMenu() {
  document.getElementById('mobileMenu').classList.toggle('open');
}

// ──────────────────────────────────────────────
// INTERSECTION OBSERVER (fade-in cards)
// ──────────────────────────────────────────────
function observeFadeIn() {
  const items = document.querySelectorAll('.fade-in');
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('visible'); io.unobserve(e.target); } });
  }, { threshold: 0.12 });
  items.forEach(el => io.observe(el));
}

// ──────────────────────────────────────────────
// VLOGS — open-source backend via noembed (no API key)
// ──────────────────────────────────────────────
let ALL_VLOGS = [];
let ACTIVE_VLOG_CAT = 'all';

function ytThumb(id) { return `https://img.youtube.com/vi/${id}/hqdefault.jpg`; }

async function loadVlogs() {
  const grid = document.getElementById('vlogsGrid');
  if (!grid) return;
  // Skeleton
  grid.innerHTML = VLOGS_SEED.map(() => `<div class="vlog-card skeleton-card"><div class="skel-thumb"></div><div class="skel-line"></div><div class="skel-line short"></div></div>`).join('');

  // Fetch metadata in parallel from noembed.com (free, keyless YouTube oEmbed proxy)
  const enriched = await Promise.all(VLOGS_SEED.map(async v => {
    const fallback = { ...v, author: 'YouTube', thumbnail: ytThumb(v.id) };
    try {
      const res = await fetch(`https://noembed.com/embed?url=https://www.youtube.com/watch?v=${v.id}`);
      if (!res.ok) return fallback;
      const data = await res.json();
      if (data.error) return fallback;
      return {
        ...v,
        title: data.title || v.title,
        author: data.author_name || 'YouTube',
        thumbnail: data.thumbnail_url || ytThumb(v.id)
      };
    } catch { return fallback; }
  }));

  ALL_VLOGS = enriched;
  renderVlogs(enriched);
}

function renderVlogs(vlogs) {
  const grid = document.getElementById('vlogsGrid');
  if (!grid) return;
  if (!vlogs.length) {
    grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;display:block;"><i class="fa-solid fa-film"></i><h3>No vlogs in this category yet</h3></div>`;
    return;
  }
  grid.innerHTML = vlogs.map(v => `
    <div class="vlog-card fade-in" onclick="playVlog('${v.id}', ${JSON.stringify(v.title).replace(/"/g, '&quot;')}, ${JSON.stringify(v.author || 'YouTube').replace(/"/g, '&quot;')})">
      <div class="vlog-thumb" style="background-image:url('${v.thumbnail}')">
        <div class="vlog-play"><i class="fa-solid fa-play"></i></div>
        <span class="vlog-cat-badge">${v.category}</span>
      </div>
      <div class="vlog-info">
        <h4>${v.title}</h4>
        <p><i class="fa-brands fa-youtube" style="color:#ff0000"></i> ${v.author || 'YouTube'}</p>
      </div>
    </div>
  `).join('');
  observeFadeIn();
}

function filterVlogs(cat, btn) {
  ACTIVE_VLOG_CAT = cat;
  document.querySelectorAll('.vcat').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  const filtered = cat === 'all' ? ALL_VLOGS : ALL_VLOGS.filter(v => v.category === cat);
  renderVlogs(filtered);
}

function playVlog(id, title, author) {
  const frame = document.getElementById('vlogFrame');
  frame.innerHTML = `<iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0" allow="accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
  document.getElementById('vlogTitle').textContent = title;
  document.getElementById('vlogChannel').innerHTML = `<i class="fa-brands fa-youtube" style="color:#ff0000"></i> ${author}`;
  openModal('vlogModal');
}

function closeVlog() {
  document.getElementById('vlogFrame').innerHTML = '';
  closeModal('vlogModal');
}

// ──────────────────────────────────────────────
// FAVORITES VIEW
// ──────────────────────────────────────────────
function updateFavCount() {
  const c = (DB.get('favorites') || []).length;
  const el = document.getElementById('favCount');
  if (el) { el.textContent = c; el.style.display = c ? 'flex' : 'none'; }
}

function openFavorites() {
  const favIds = DB.get('favorites') || [];
  const hotels = DB.get('hotels').filter(h => favIds.includes(h.id));
  const list = document.getElementById('favoritesList');
  if (!hotels.length) {
    list.innerHTML = `<div class="empty-state" style="display:block;padding:40px 0;"><i class="fa-regular fa-heart"></i><h3>No favorites yet</h3><p>Tap the heart on any stay to save it here.</p></div>`;
  } else {
    list.innerHTML = hotels.map(h => `
      <div class="fav-row">
        <div class="fav-img" style="background-image:url('${h.img}')"></div>
        <div class="fav-info">
          <h4>${h.name}</h4>
          <p><i class="fa-solid fa-location-dot"></i> ${h.location}</p>
          <span class="fav-price">${fmtPrice(h.price)} / night</span>
        </div>
        <div class="fav-actions">
          <button class="btn-primary" onclick="closeModal('favoritesModal');openBooking('${h.id}')">Book</button>
          <button class="admin-btn danger" onclick="removeFav('${h.id}')"><i class="fa-solid fa-trash"></i></button>
        </div>
      </div>
    `).join('');
  }
  openModal('favoritesModal');
}

function removeFav(id) {
  let favs = DB.get('favorites') || [];
  favs = favs.filter(f => f !== id);
  DB.set('favorites', favs);
  openFavorites();
  applyFilterSort();
  showToast('Removed from favorites');
}

// ──────────────────────────────────────────────
// SCROLL PROGRESS + BACK TO TOP
// ──────────────────────────────────────────────
window.addEventListener('scroll', () => {
  const h = document.documentElement;
  const pct = (h.scrollTop / (h.scrollHeight - h.clientHeight)) * 100;
  const bar = document.getElementById('scrollProgress');
  if (bar) bar.style.width = pct + '%';
  const btt = document.getElementById('backToTop');
  if (btt) btt.classList.toggle('visible', window.scrollY > 600);
});

// ──────────────────────────────────────────────
// NEWSLETTER
// ──────────────────────────────────────────────
function subscribeNewsletter(e) {
  e.preventDefault();
  const email = document.getElementById('newsEmail').value.trim();
  if (!email.includes('@')) { showToast('Enter a valid email'); return; }
  DB.push('subscribers', { id: Date.now().toString(), email, subscribedAt: new Date().toISOString() });
  document.getElementById('newsEmail').value = '';
  showToast('🎉 Subscribed! Check your inbox for a welcome guide.');
}

// ──────────────────────────────────────────────
// FLIGHTS — render, filter, book
// ──────────────────────────────────────────────
let FLIGHT_FILTER = 'all';
let FLIGHT_SORT = 'price-asc';

function renderFlights(flights) {
  const grid = document.getElementById('flightsGrid');
  if (!grid) return;
  if (!flights.length) {
    grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;display:block;"><i class="fa-solid fa-plane-circle-xmark"></i><h3>No flights match your filters</h3></div>`;
    return;
  }
  grid.innerHTML = flights.map(f => `
    <div class="flight-card fade-in">
      <div class="flight-airline">
        <div class="flight-logo">${f.logo}</div>
        <div>
          <div class="flight-name">${f.airline}</div>
          <div class="flight-code">${f.code} · ${f.class}</div>
        </div>
      </div>
      <div class="flight-route">
        <div class="flight-time">
          <div class="flight-hour">${f.depart}</div>
          <div class="flight-airport">${f.fromCode}</div>
        </div>
        <div class="flight-line">
          <span class="flight-duration">${f.duration}</span>
          <div class="flight-dash"><i class="fa-solid fa-plane"></i></div>
          <span class="flight-stops">${f.stops}</span>
        </div>
        <div class="flight-time">
          <div class="flight-hour">${f.arrive}</div>
          <div class="flight-airport">${f.toCode}</div>
        </div>
      </div>
      <div class="flight-meta">
        <div class="flight-cities">${f.from} → ${f.to}</div>
      </div>
      <div class="flight-action">
        <div class="flight-price">${fmtPrice(f.price)}</div>
        <button class="btn-book" onclick="bookFlight('${f.id}')">Book</button>
      </div>
    </div>
  `).join('');
  observeFadeIn();
}

function applyFlightFilters() {
  let list = DB.get('flights');
  if (FLIGHT_FILTER !== 'all') {
    list = list.filter(f => (f.tags || []).includes(FLIGHT_FILTER));
  }
  switch (FLIGHT_SORT) {
    case 'price-asc': list = [...list].sort((a, b) => a.price - b.price); break;
    case 'price-desc': list = [...list].sort((a, b) => b.price - a.price); break;
    case 'duration': list = [...list].sort((a, b) => parseDur(a.duration) - parseDur(b.duration)); break;
  }
  renderFlights(list);
}
function parseDur(s) { const m = s.match(/(\d+)h\s*(\d+)?/); return m ? parseInt(m[1]) * 60 + (parseInt(m[2]) || 0) : 0; }

function filterFlights(filter, btn) {
  FLIGHT_FILTER = filter;
  document.querySelectorAll('.flchip').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  applyFlightFilters();
}
function sortFlights(sort) { FLIGHT_SORT = sort; applyFlightFilters(); }

function bookFlight(fid) {
  const f = DB.get('flights').find(x => x.id === fid);
  if (!f) return;
  const name = prompt(`Booking ${f.airline} ${f.code}\n${f.from} → ${f.to}\nPrice: ${fmtPrice(f.price)}\n\nEnter passenger name:`);
  if (!name) return;
  const booking = DB.push('flightBookings', {
    id: `FL${Date.now()}`,
    flightId: fid, airline: f.airline, code: f.code, route: `${f.from} → ${f.to}`,
    passenger: name, price: f.price, class: f.class,
    bookedAt: new Date().toISOString(), status: 'confirmed'
  });
  showToast(`✈️ Flight booked! Ref: ${booking.id}`);
}

// ──────────────────────────────────────────────
// TRIP PACKAGES — render, filter, book, details
// ──────────────────────────────────────────────
let TRIP_FILTER = 'all';

function renderTrips(trips) {
  const grid = document.getElementById('tripsGrid');
  if (!grid) return;
  if (!trips.length) {
    grid.innerHTML = `<div class="empty-state" style="grid-column:1/-1;display:block;"><i class="fa-solid fa-suitcase-rolling"></i><h3>No trips match your filters</h3></div>`;
    return;
  }
  grid.innerHTML = trips.map(t => {
    const discount = Math.round(((t.originalPrice - t.price) / t.originalPrice) * 100);
    return `
    <div class="trip-card fade-in">
      <div class="trip-img" style="background-image:url('${t.img}')">
        <span class="trip-discount">${discount}% OFF</span>
        <span class="trip-type-badge">${t.type}</span>
      </div>
      <div class="trip-body">
        <div class="trip-header">
          <h3>${t.name}</h3>
          <span class="trip-rating"><i class="fa-solid fa-star"></i> ${t.rating}</span>
        </div>
        <p class="trip-dest"><i class="fa-solid fa-location-dot"></i> ${t.destination}</p>
        <div class="trip-meta">
          <span><i class="fa-regular fa-calendar"></i> ${t.days}D / ${t.nights}N</span>
        </div>
        <div class="trip-includes">
          ${t.includes.slice(0, 3).map(i => `<span class="amenity-tag">${i}</span>`).join('')}
          ${t.includes.length > 3 ? `<span class="amenity-tag">+${t.includes.length - 3} more</span>` : ''}
        </div>
        <div class="trip-footer">
          <div>
            <div class="trip-old-price">${fmtPrice(t.originalPrice)}</div>
            <div class="trip-price">${fmtPrice(t.price)} <span class="price-per">/ person</span></div>
          </div>
          <button class="btn-book" onclick="openTripDetails('${t.id}')">View Details</button>
        </div>
      </div>
    </div>`;
  }).join('');
  observeFadeIn();
}

function filterTrips(filter, btn) {
  TRIP_FILTER = filter;
  document.querySelectorAll('.tchip').forEach(b => b.classList.remove('active'));
  if (btn) btn.classList.add('active');
  const all = DB.get('trips');
  const list = filter === 'all' ? all : all.filter(t => t.type.toLowerCase() === filter);
  renderTrips(list);
}

function openTripDetails(tid) {
  const t = DB.get('trips').find(x => x.id === tid);
  if (!t) return;
  const discount = Math.round(((t.originalPrice - t.price) / t.originalPrice) * 100);
  const html = `
    <div class="trip-detail-hero" style="background-image:url('${t.img}')">
      <div class="trip-detail-overlay">
        <span class="trip-type-badge">${t.type}</span>
        <h2>${t.name}</h2>
        <p><i class="fa-solid fa-location-dot"></i> ${t.destination} · ${t.days}D / ${t.nights}N</p>
      </div>
    </div>
    <div class="trip-detail-body">
      <div class="trip-detail-section">
        <h3><i class="fa-solid fa-circle-check"></i> Package Includes</h3>
        <div class="trip-includes-list">
          ${t.includes.map(i => `<div class="trip-include-item"><i class="fa-solid fa-check"></i> ${i}</div>`).join('')}
        </div>
      </div>
      <div class="trip-detail-section">
        <h3><i class="fa-solid fa-route"></i> Day-by-Day Itinerary</h3>
        <ol class="trip-itinerary">
          ${t.itinerary.map((d, i) => `<li><span class="day-num">Day ${i + 1}</span><span class="day-text">${d}</span></li>`).join('')}
        </ol>
      </div>
      <div class="trip-detail-cta">
        <div>
          <div class="trip-old-price">${fmtPrice(t.originalPrice)}</div>
          <div class="trip-price-big">${fmtPrice(t.price)} <span class="price-per">/ person</span></div>
          <div class="trip-discount-text">Save ${discount}% — Limited time</div>
        </div>
        <button class="btn-primary large" onclick="bookTrip('${t.id}')"><i class="fa-solid fa-suitcase"></i> Book This Trip</button>
      </div>
    </div>
  `;
  document.getElementById('tripDetailContent').innerHTML = html;
  openModal('tripModal');
}

function bookTrip(tid) {
  const t = DB.get('trips').find(x => x.id === tid);
  if (!t) return;
  const name = prompt(`Book "${t.name}"\n${t.days}D/${t.nights}N · ${fmtPrice(t.price)} per person\n\nEnter your full name:`);
  if (!name) return;
  const travelers = parseInt(prompt('Number of travelers?', '2') || '1', 10);
  const booking = DB.push('tripBookings', {
    id: `TR${Date.now()}`,
    tripId: tid, tripName: t.name, destination: t.destination,
    days: t.days, nights: t.nights,
    leadTraveler: name, travelers,
    pricePerPerson: t.price, total: t.price * travelers,
    bookedAt: new Date().toISOString(), status: 'confirmed'
  });
  closeModal('tripModal');
  showToast(`🎉 Trip booked! Ref: ${booking.id} · Total ${fmtPrice(booking.total)}`);
}

// ──────────────────────────────────────────────
// INIT
// ──────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', () => {
  initTheme();
  // Restore currency selector
  const cur = document.getElementById('currency');
  if (cur) cur.value = CURRENT_CURRENCY;

  renderHotels(DB.get('hotels'));
  renderDestinations(DB.get('destinations'));
  renderFlights(DB.get('flights'));
  applyFlightFilters();
  renderTrips(DB.get('trips'));
  loadVlogs();
  updateFavCount();

  // Set default dates
  const today = new Date();
  const tomorrow = new Date(today); tomorrow.setDate(today.getDate() + 1);
  const dayAfter = new Date(today); dayAfter.setDate(today.getDate() + 4);
  const fmt = d => d.toISOString().split('T')[0];
  const ci = document.getElementById('checkin');
  const co = document.getElementById('checkout');
  if (ci) ci.value = fmt(tomorrow);
  if (co) co.value = fmt(dayAfter);

  // Smooth-scroll active nav link highlighting
  const sections = ['hotels-section', 'flights-section', 'trips-section', 'vlogs-section', 'destinations-section', 'experiences'];
  const links = document.querySelectorAll('.nav-link');
  window.addEventListener('scroll', () => {
    let active = null;
    sections.forEach(id => {
      const el = document.getElementById(id);
      if (el && el.getBoundingClientRect().top <= 120) active = id;
    });
    links.forEach(l => {
      const href = l.getAttribute('href') || '';
      l.classList.toggle('active', href === `#${active}`);
    });
  });
});
