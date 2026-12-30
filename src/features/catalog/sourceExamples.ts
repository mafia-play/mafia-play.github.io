import sourceExamples from '../../../research/verification/source-worked-examples-2026-12-29.json';
import bazporsExamples from '../../../research/examples/bazpors-source-cases-2026-12-29.json';

interface BilingualText {
  fa: string;
  en: string;
}

export interface SourceWorkedExample {
  id: string;
  scenarioId: string;
  questionNumbers: number[];
  title: BilingualText;
  situation: BilingualText;
  result: BilingualText;
  limits: BilingualText;
  source: {
    url: string;
    locator: string;
    basis: string;
    access: string;
  };
}

export function selectSourceWorkedExamples(scenarioId?: string): readonly SourceWorkedExample[] {
  return [...sourceExamples.cases, ...bazporsExamples.cases].filter(
    (entry) => !scenarioId || entry.scenarioId === scenarioId,
  );
}
