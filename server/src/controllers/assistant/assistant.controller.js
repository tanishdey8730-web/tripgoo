import OpenAI from 'openai';
import { FAQ } from '../../data/faq.js';
import { AssistantConversation } from '../../models/AssistantConversation.js';
import { Hotel } from '../../models/Hotel.js';
import { Flight } from '../../models/Flight.js';
import { Trip } from '../../models/Trip.js';
import { Booking } from '../../models/Booking.js';

function getClient() {
  if (!process.env.OPENAI_API_KEY) {
    const err = new Error('OPENAI_API_KEY is not configured');
    err.statusCode = 500;
    throw err;
  }
  return new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
}

function compact(items, n = 6) {
  return (items || []).slice(0, n);
}

async function tool_search_hotels({ query, maxResults = 6 }) {
  const q = String(query || '').trim();
  if (!q) return { hotels: [] };
  const hotels = await Hotel.find({ active: true, $text: { $search: q } }).sort({ rating: -1 }).limit(Math.min(20, maxResults));
  return {
    hotels: hotels.map((h) => ({
      id: h._id.toString(),
      name: h.name,
      location: h.location,
      rating: h.rating,
      image: h.images?.[0] || h.image || '',
      rooms: (h.rooms || []).map((r) => ({ type: r.type, pricePerNight: r.pricePerNight, maxGuests: r.maxGuests })),
    })),
  };
}

async function tool_search_flights({ query, maxResults = 6 }) {
  const q = String(query || '').trim();
  if (!q) return { flights: [] };
  const flights = await Flight.find({ active: true, $text: { $search: q } }).sort({ createdAt: -1 }).limit(Math.min(20, maxResults));
  return {
    flights: flights.map((f) => ({
      id: f._id.toString(),
      airline: f.airline,
      code: f.code,
      from: f.from,
      to: f.to,
      price: f.price,
      stops: f.stops,
      flightClass: f.flightClass,
    })),
  };
}

async function tool_search_trips({ query, maxResults = 6 }) {
  const q = String(query || '').trim();
  if (!q) return { trips: [] };
  const trips = await Trip.find({ active: true, $text: { $search: q } }).sort({ createdAt: -1 }).limit(Math.min(20, maxResults));
  return {
    trips: trips.map((t) => ({
      id: t._id.toString(),
      name: t.name,
      destination: t.destination,
      days: t.days,
      nights: t.nights,
      pricePerPerson: t.pricePerPerson,
    })),
  };
}

async function tool_booking_help({ hotelId, roomType, checkIn, checkOut, guests }) {
  return {
    message:
      'To create a booking, call POST /api/bookings with {hotelId, roomType, guests, checkIn, checkOut}. You can also check availability at GET /api/hotels/:id/availability.',
    suggestedPayload: { hotelId, roomType, checkIn, checkOut, guests },
  };
}

async function tool_get_my_booking({ bookingId, userId }) {
  const code = String(bookingId || '').trim();
  if (!code) return { booking: null };
  const booking = await Booking.findOne({ bookingId: code, userId });
  if (!booking) return { booking: null };
  return {
    booking: {
      bookingId: booking.bookingId,
      status: booking.bookingStatus,
      paymentStatus: booking.paymentStatus,
      refundStatus: booking.refundStatus,
      hotel: booking.hotelSnapshot,
      roomType: booking.roomType,
      guests: booking.guests,
      checkIn: booking.checkIn,
      checkOut: booking.checkOut,
      totalPrice: booking.totalPrice,
    },
  };
}

async function tool_faq({ query }) {
  const q = String(query || '').toLowerCase();
  const hits = FAQ.filter((x) => x.q.toLowerCase().includes(q) || x.a.toLowerCase().includes(q)).slice(0, 5);
  return { results: hits.length ? hits : FAQ.slice(0, 5) };
}

const tools = [
  {
    type: 'function',
    function: {
      name: 'search_hotels',
      description: 'Search TripGo hotels by text query.',
      parameters: {
        type: 'object',
        properties: { query: { type: 'string' }, maxResults: { type: 'number' } },
        required: ['query'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'search_flights',
      description: 'Search TripGo flights by text query.',
      parameters: {
        type: 'object',
        properties: { query: { type: 'string' }, maxResults: { type: 'number' } },
        required: ['query'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'search_trips',
      description: 'Search TripGo trips by text query.',
      parameters: {
        type: 'object',
        properties: { query: { type: 'string' }, maxResults: { type: 'number' } },
        required: ['query'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'get_my_booking',
      description: 'Get booking details for the current logged-in user by bookingId code.',
      parameters: {
        type: 'object',
        properties: { bookingId: { type: 'string' } },
        required: ['bookingId'],
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'booking_help',
      description: 'Explain how to book a hotel in TripGo.',
      parameters: {
        type: 'object',
        properties: {
          hotelId: { type: 'string' },
          roomType: { type: 'string' },
          checkIn: { type: 'string' },
          checkOut: { type: 'string' },
          guests: { type: 'number' },
        },
      },
    },
  },
  {
    type: 'function',
    function: {
      name: 'faq',
      description: 'Answer TripGo FAQ questions.',
      parameters: {
        type: 'object',
        properties: { query: { type: 'string' } },
        required: ['query'],
      },
    },
  },
];

async function runToolCall(call, userId) {
  const name = call.function.name;
  const args = JSON.parse(call.function.arguments || '{}');

  switch (name) {
    case 'search_hotels':
      return tool_search_hotels(args);
    case 'search_flights':
      return tool_search_flights(args);
    case 'search_trips':
      return tool_search_trips(args);
    case 'get_my_booking':
      return tool_get_my_booking({ ...args, userId });
    case 'booking_help':
      return tool_booking_help(args);
    case 'faq':
      return tool_faq(args);
    default:
      return { error: `Unknown tool: ${name}` };
  }
}

function assistantSystem() {
  return [
    'You are TripGo AI Travel Assistant.',
    'You can recommend hotels, suggest flights, plan trips, give budget guidance, discover destinations, answer FAQs, and assist with booking.',
    'Use tools whenever you need TripGo data (hotels, flights, trips, bookings).',
    'Be concise. Ask clarifying questions when necessary.',
    'Never fabricate data; if you do not know, use tools or say you cannot find it.',
  ].join('\n');
}

export async function listConversations(req, res, next) {
  try {
    const list = await AssistantConversation.find({ userId: req.user.id })
      .sort({ updatedAt: -1 })
      .limit(50)
      .select('title createdAt updatedAt');
    return res.json({ conversations: list });
  } catch (e) {
    return next(e);
  }
}

export async function getConversation(req, res, next) {
  try {
    const c = await AssistantConversation.findOne({ _id: req.params.id, userId: req.user.id });
    if (!c) return res.status(404).json({ message: 'Conversation not found' });
    return res.json({ conversation: c });
  } catch (e) {
    return next(e);
  }
}

export async function deleteConversation(req, res, next) {
  try {
    const c = await AssistantConversation.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    if (!c) return res.status(404).json({ message: 'Conversation not found' });
    return res.json({ message: 'Conversation deleted' });
  } catch (e) {
    return next(e);
  }
}

export async function chatAssistant(req, res, next) {
  try {
    const { conversationId, message } = req.body || {};
    const text = String(message || '').trim();
    if (!text) return res.status(400).json({ message: 'message required' });

    let convo = null;
    if (conversationId) {
      convo = await AssistantConversation.findOne({ _id: conversationId, userId: req.user.id });
    }
    if (!convo) {
      convo = await AssistantConversation.create({
        userId: req.user.id,
        title: 'TripGo Assistant',
        messages: [],
      });
    }

    convo.messages.push({ role: 'user', content: text });
    convo.messages = convo.messages.slice(-40);
    await convo.save();

    const client = getClient();
    const model = process.env.OPENAI_MODEL || 'gpt-4.1-mini';

    let messages = [
      { role: 'system', content: assistantSystem() },
      ...convo.messages.map((m) => ({ role: m.role, content: m.content })),
    ];

    // Tool loop (max 3)
    for (let i = 0; i < 3; i++) {
      // eslint-disable-next-line no-await-in-loop
      const resp = await client.chat.completions.create({
        model,
        temperature: 0.6,
        messages,
        tools,
        tool_choice: 'auto',
      });

      const msg = resp.choices?.[0]?.message;
      if (!msg) break;

      if (msg.tool_calls?.length) {
        messages.push({ role: 'assistant', content: msg.content || '', tool_calls: msg.tool_calls });
        // execute tools and feed back
        // eslint-disable-next-line no-await-in-loop
        for (const call of msg.tool_calls) {
          // eslint-disable-next-line no-await-in-loop
          const result = await runToolCall(call, req.user.id);
          messages.push({
            role: 'tool',
            tool_call_id: call.id,
            content: JSON.stringify(result),
          });
        }
        continue;
      }

      const out = msg.content || '';
      convo.messages.push({ role: 'assistant', content: out });
      convo.messages = convo.messages.slice(-40);
      await convo.save();

      return res.json({ conversationId: convo._id.toString(), message: out });
    }

    // fallback
    return res.json({ conversationId: convo._id.toString(), message: "I'm not sure—can you rephrase that?" });
  } catch (e) {
    return next(e);
  }
}

