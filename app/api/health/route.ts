import { NextResponse } from 'next/server';

export async function GET() {
  return NextResponse.json({
    status: 'ok',
    timestamp: Date.now(),
    version: '1.0.0',
    services: {
      finnhub: !!process.env.FINNHUB_API_KEY,
      huggingface: !!process.env.HUGGINGFACE_API_TOKEN,
    },
  });
}
