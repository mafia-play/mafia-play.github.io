import { Component, Suspense, lazy, type ReactNode } from 'react';
import { Button } from '../../ui/components';
import { usePrefs } from '../../ui/preferences';

const DeferredPanel = lazy(() =>
  import('./QuestionsPanel').then((module) => ({ default: module.ResearchQuestionsPanel })),
);
const DeferredOverview = lazy(() =>
  import('./QuestionsPanel').then((module) => ({ default: module.ResearchQuestionsOverview })),
);

function LoadingQuestions() {
  const { t } = usePrefs();
  return <p role="status">{t('در حال باز کردن پرسش‌ها…', 'Opening rule questions…')}</p>;
}

function QuestionRecovery() {
  const { t } = usePrefs();
  return (
    <div className="stack-tight">
      <p role="alert">
        {t(
          'بخش پرسش‌ها باز نشد. برای بارگذاری دوباره آن، صفحه را بازخوانی کن.',
          'Rule questions could not open. Reload the page to load this section again.',
        )}
      </p>
      <Button variant="secondary" onClick={() => window.location.reload()}>
        {t('بارگذاری دوباره', 'Reload')}
      </Button>
    </div>
  );
}

class ResearchQuestionsBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    return this.state.failed ? <QuestionRecovery /> : this.props.children;
  }
}

export function ResearchQuestionsPanel(props: {
  scenarioId: string;
  roleId?: string;
  defaultOpen?: boolean;
}) {
  return (
    <ResearchQuestionsBoundary key={`${props.scenarioId}:${props.roleId ?? ''}`}>
      <Suspense fallback={<LoadingQuestions />}>
        <DeferredPanel {...props} />
      </Suspense>
    </ResearchQuestionsBoundary>
  );
}

export function ResearchQuestionsOverview() {
  return (
    <ResearchQuestionsBoundary>
      <Suspense fallback={<LoadingQuestions />}>
        <DeferredOverview />
      </Suspense>
    </ResearchQuestionsBoundary>
  );
}
