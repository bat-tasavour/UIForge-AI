import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/services/db';
import { Generation } from '@/services/models';

export async function GET(req: NextRequest) {
  try {
    await connectToDatabase();
    
    // Fetch recent 10 generations
    const generations = await Generation.find()
      .sort({ createdAt: -1 })
      .limit(10)
      .lean();

    return NextResponse.json(generations);
  } catch (error) {
    console.error('Fetch Projects Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
