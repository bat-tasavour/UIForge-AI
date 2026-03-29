import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/services/db';
import { Generation } from '@/services/models';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectToDatabase();
    const { id } = await params;
    
    const generation = await Generation.findById(id);
    
    if (!generation) {
      return NextResponse.json({ error: 'Not Found' }, { status: 404 });
    }

    // Map DB status to pipeline stages (simplified for UI)
    let stage = 'idle';
    let progress = 0;
    
    switch (generation.status) {
      case 'pending':
        stage = 'input';
        progress = 10;
        break;
      case 'parsing':
        stage = 'parsing';
        progress = 30;
        break;
      case 'generating':
        stage = 'code_generation';
        progress = 70;
        break;
      case 'completed':
        stage = 'completed';
        progress = 100;
        break;
      case 'failed':
        stage = 'failed';
        progress = 100;
        break;
    }

    return NextResponse.json({
      id: generation._id,
      status: generation.status,
      stage,
      progress,
      ast: generation.ast,
      generatedCode: generation.generatedCode,
      createdAt: generation.createdAt
    });

  } catch (error) {
    console.error('Fetch Generation Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}
