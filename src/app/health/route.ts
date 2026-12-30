import { connection, NextResponse } from 'next/server';
import { APP_META } from '@/config/cloudwise';

export async function GET() {
  await connection();

  return NextResponse.json({
    roll_no: process.env.STUDENT_ROLL_NO || APP_META.rollNo,
    problem: APP_META.problemNumber,
    commit:
      process.env.VERCEL_GIT_COMMIT_SHA ||
      process.env.GIT_COMMIT_HASH ||
      APP_META.commitHash,
  });
}
