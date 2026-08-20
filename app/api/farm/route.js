import { NextResponse } from "next/server";

const base = {
  farm: "Channapatna Farm",
  crop: "Tomato",
  location: "Channapatna, Karnataka",
  moisture: 27,
  temperature: 28,
  humidity: 63,
  rainProbability: 18,
  tankLevel: 74,
  nutrients: { nitrogen: 38, phosphorus: 16, potassium: 42 },
  pump: false,
  autoMode: true
};

function jitter(value, amount) {
  return Math.max(0, Math.round((value + (Math.random() * amount * 2 - amount)) * 10) / 10);
}

export async function GET() {
  const data = {
    ...base,
    moisture: jitter(base.moisture, 2),
    temperature: jitter(base.temperature, 1),
    humidity: jitter(base.humidity, 2),
    rainProbability: Math.round(jitter(base.rainProbability, 5)),
    tankLevel: Math.round(jitter(base.tankLevel, 2)),
    nutrients: {
      nitrogen: Math.round(jitter(base.nutrients.nitrogen, 2)),
      phosphorus: Math.round(jitter(base.nutrients.phosphorus, 1)),
      potassium: Math.round(jitter(base.nutrients.potassium, 2))
    },
    timestamp: new Date().toISOString()
  };
  return NextResponse.json(data);
}
