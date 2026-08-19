import { NextResponse } from "next/server";

export async function POST(request) {
  const d = await request.json();

  const moisture = Number(d.moisture ?? 27);
  const rain = Number(d.rainProbability ?? 18);
  const tank = Number(d.tankLevel ?? 74);
  const crop = d.crop ?? "Tomato";

  let type = "good";
  let title = "Conditions look healthy";
  let text = "No immediate irrigation is required. Continue monitoring the field.";
  let duration = 0;

  if (moisture < 25 && rain >= 60) {
    type = "warning";
    title = "Delay irrigation";
    text = `Soil moisture is low, but rain probability is ${rain}%. Postpone irrigation to avoid unnecessary water use.`;
  } else if (moisture < 30 && rain < 60 && tank >= 20) {
    type = "critical";
    duration = Math.max(5, Math.round((35 - moisture) * 0.8));
    title = "Irrigation recommended";
    text = `${crop} soil moisture is below the preferred range. Rain probability is only ${rain}%, so irrigation for about ${duration} minutes is recommended.`;
  } else if (tank < 20) {
    type = "warning";
    title = "Water tank is low";
    text = "Irrigation may be required, but the available water level is too low. Refill the tank before watering.";
  } else if (moisture >= 30 && moisture <= 55) {
    type = "good";
    title = "Moisture is in the target zone";
    text = "Current soil moisture is suitable for the selected crop.";
  }

  return NextResponse.json({ type, title, text, duration });
}
