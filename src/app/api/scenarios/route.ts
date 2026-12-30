import { NextResponse } from 'next/server';
import { listScenarios, saveScenario } from '@/lib/db';
import { runEstimate, validateWorkloadInput } from '@/lib/estimator';

export async function GET() {
  try {
    const scenarios = await listScenarios();
    return NextResponse.json({ scenarios });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Failed to load scenarios.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const validation = validateWorkloadInput(body);

    if (!validation.valid) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    const estimate = runEstimate(validation.data);
    const scenarioName =
      validation.data.name ||
      `${estimate.recommendations.serviceModel} / ${estimate.recommendations.deploymentModel} (${validation.data.users} users)`;

    const scenario = await saveScenario(scenarioName, validation.data, estimate);
    return NextResponse.json({ scenario }, { status: 201 });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : 'Failed to save scenario.';
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
