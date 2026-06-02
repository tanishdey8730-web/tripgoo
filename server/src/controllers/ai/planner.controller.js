import OpenAI from 'openai';

function zodValidate(schema, body) {
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    const err = new Error('Validation error');
    err.statusCode = 400;
    err.details = parsed.error.flatten();
    throw err;
  }
  return parsed.data;
}

function getClient() {
  if (!process.env.OPENAI_API_KEY) {
    const err = new Error('OPENAI_API_KEY is not configured');
    err.statusCode = 500;
    throw err;
  }
  return new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
}

function systemPrompt() {
  return [
    'You are TripGo AI Travel Planner.',
    'Generate a practical itinerary with real-world timing and budget.',
    'Return ONLY valid JSON matching the schema.',
    'No markdown.',
    '',
    'JSON Schema:',
    '{',
    '  "title": string,',
    '  "destination": string,',
    '  "summary": string,',
    '  "estimatedBudget": { "currency": "INR", "total": number, "breakdown": { "hotels": number, "food": number, "activities": number, "transport": number, "misc": number } },',
    '  "recommendations": {',
    '     "hotels": [{ "name": string, "area": string, "pricePerNight": number, "notes": string }],',
    '     "restaurants": [{ "name": string, "cuisine": string, "priceRange": string, "area": string }],',
    '     "activities": [{ "name": string, "type": string, "estimatedCost": number, "notes": string }]',
    '  },',
    '  "days": [',
    '     { "day": number, "theme": string, "schedule": [ { "time": "HH:MM", "title": string, "details": string, "estimatedCost": number } ] }',
    '  ]',
    '}',
  ].join('\n');
}

export async function generatePlan(req, res, next, { plannerInputSchema }) {
  try {
    const input = zodValidate(plannerInputSchema, req.body);
    const client = getClient();
    const model = process.env.OPENAI_MODEL || 'gpt-4.1-mini';

    const userPrompt = {
      destination: input.destination,
      budget: input.budget,
      days: input.days,
      interests: input.interests,
      travelers: input.travelers,
      currency: 'INR',
    };

    const completion = await client.chat.completions.create({
      model,
      temperature: 0.4,
      messages: [
        { role: 'system', content: systemPrompt() },
        { role: 'user', content: JSON.stringify(userPrompt) },
      ],
      response_format: { type: 'json_object' },
    });

    const text = completion.choices?.[0]?.message?.content || '{}';
    let plan;
    try {
      plan = JSON.parse(text);
    } catch {
      return res.status(502).json({ message: 'AI returned invalid JSON' });
    }

    return res.json({ plan });
  } catch (e) {
    return next(e);
  }
}

export async function chat(req, res, next, { chatSchema }) {
  try {
    const data = zodValidate(chatSchema, req.body);
    const client = getClient();
    const model = process.env.OPENAI_MODEL || 'gpt-4.1-mini';

    const completion = await client.chat.completions.create({
      model,
      temperature: 0.6,
      messages: [
        { role: 'system', content: 'You are TripGo AI assistant. Be concise and helpful.' },
        ...data.thread.map((m) => ({ role: m.role, content: m.content })),
      ],
    });

    const message = completion.choices?.[0]?.message?.content || '';
    return res.json({ message });
  } catch (e) {
    return next(e);
  }
}

