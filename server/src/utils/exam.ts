import type { ExamBookConfig } from '@prisma/client';
import { ExamProgressStatus } from '@prisma/client';

export function requiresWriting(config: Pick<ExamBookConfig, 'writingMax'>) {
  return config.writingMax > 0;
}

export function requiresPractice(config: Pick<ExamBookConfig, 'practiceMax'>) {
  return config.practiceMax > 0;
}

export function validateExamConfig(writingMax: number, practiceMax: number) {
  const total = writingMax + practiceMax;
  if (total !== 100) {
    return 'Writing and practice marks must add up to exactly 100.';
  }
  if (writingMax < 0 || practiceMax < 0) {
    return 'Marks cannot be negative.';
  }
  return null;
}

export function computeExamStatus(
  config: ExamBookConfig,
  writingMarks: number | null,
  practiceMarks: number | null,
  writingFinalized: boolean,
  practiceFinalized: boolean,
): ExamProgressStatus {
  const needW = requiresWriting(config);
  const needP = requiresPractice(config);
  const hasAny =
    (needW && writingMarks !== null) || (needP && practiceMarks !== null);
  if (!hasAny) return ExamProgressStatus.NOT_STARTED;
  const wDone = !needW || (writingMarks !== null && writingFinalized);
  const pDone = !needP || (practiceMarks !== null && practiceFinalized);
  if (wDone && pDone) return ExamProgressStatus.COMPLETED;
  return ExamProgressStatus.IN_PROGRESS;
}

export function computeTotal(
  config: ExamBookConfig,
  writingMarks: number | null,
  practiceMarks: number | null,
) {
  let total = 0;
  if (requiresWriting(config) && writingMarks !== null) total += writingMarks;
  if (requiresPractice(config) && practiceMarks !== null) total += practiceMarks;
  return total;
}