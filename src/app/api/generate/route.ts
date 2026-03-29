import { NextRequest, NextResponse } from 'next/server';
import { connectToDatabase } from '@/services/db';
import { User, Project, Generation } from '@/services/models';
import { runPipeline } from '@/features/pipeline';

export async function POST(req: NextRequest) {
  try {
    await connectToDatabase();
    
    const body = await req.json();
    const { inputType, payload } = body;
    
    if (!['image', 'url', 'text'].includes(inputType)) {
      return NextResponse.json({ error: 'Invalid input type' }, { status: 400 });
    }

    // Mock User and Project for now (since we don't have real Auth)
    let user = await User.findOne({ email: 'demo@uiforge.ai' });
    if (!user) {
      user = await User.create({ email: 'demo@uiforge.ai', name: 'Demo User' });
    }

    let project = await Project.findOne({ userId: user._id, name: 'Demo Project' });
    if (!project) {
      project = await Project.create({ userId: user._id, name: 'Demo Project' });
    }

    // Create a new Generation document
    const generation = await Generation.create({
      userId: user._id,
      projectId: project._id,
      inputType,
      [inputType === 'url' ? 'sourceUrl' : 'sourceImageId']: payload,
      status: 'pending',
    });

    // Start background processing pipeline
    // Next.js doesn't natively support true background tasks in API routes,
    // but we can fire-and-forget an async function (might be killed on serverless)
    // For a real SaaS, this would use a Queue (e.g., BullMQ, Vercel Functions with maxDuration, or AWS SQS).
    runBackgroundPipeline(generation._id.toString(), { type: inputType, content: payload });

    return NextResponse.json({ id: generation._id }, { status: 201 });
  } catch (error) {
    console.error('Generation Error:', error);
    return NextResponse.json({ error: 'Internal Server Error' }, { status: 500 });
  }
}

async function runBackgroundPipeline(generationId: string, input: any) {
  try {
    // We must connect to DB again inside the async task to ensure connection
    await connectToDatabase();
    
    // Update status to parsing
    await Generation.findByIdAndUpdate(generationId, { status: 'parsing' });

    // Run the core pipeline
    const { ast, files: code } = await runPipeline(input);

    // Update with completion
    await Generation.findByIdAndUpdate(generationId, {
      status: 'completed',
      ast,
      generatedCode: code,
      updatedAt: new Date()
    });

  } catch (error) {
    console.error(`Pipeline failed for ${generationId}:`, error);
    await connectToDatabase();
    await Generation.findByIdAndUpdate(generationId, { status: 'failed', updatedAt: new Date() });
  }
}
