import { NextResponse } from 'next/server';
import { runEstimate, validateWorkloadInput } from '@/lib/estimator';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const validation = validateWorkloadInput(body);

    if (!validation.valid) {
      return NextResponse.json(
        { error: validation.error },
        { status: 400 }
      );
    }

    const estimate = runEstimate(validation.data);

    return NextResponse.json({
      recommendations: estimate.recommendations,
      costs: estimate.costs,
      elasticity: estimate.elasticity,
      slaBreach: {
        breachCount: estimate.elasticity.slaBreachCount,
        breachHours: estimate.elasticity.slaBreachHours,
      },
    });
  } catch (error) {
    const message =
      error instanceof SyntaxError
        ? 'Invalid JSON payload.'
        : 'Failed to calculate workload estimate.';
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
