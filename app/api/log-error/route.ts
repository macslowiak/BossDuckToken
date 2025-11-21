import { NextRequest, NextResponse } from 'next/server';

/**
 * API route to log client-side errors to server console
 * This ensures errors visible in browser also appear in Docker logs
 */
export async function POST(request: NextRequest) {
  try {
    const error = await request.json();
    
    // Log to server console (which appears in Docker logs) - max 2 lines
    const errorType = error.type || 'error';
    const message = (error.message || error.error || 'Unknown error').substring(0, 100);
    const location = error.filename ? `${error.filename}:${error.lineno}` : '';
    
    console.error(`[CLIENT ${errorType.toUpperCase()}] ${message}${location ? ` (${location})` : ''}`);
    
    return NextResponse.json({ success: true, logged: true });
  } catch (error: any) {
    console.error('❌ Error logging endpoint failed:', error);
    return NextResponse.json(
      { error: 'Failed to log error' },
      { status: 500 }
    );
  }
}

