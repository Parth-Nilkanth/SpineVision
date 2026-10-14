import React from 'react';
import { useTheme } from '@/hooks/useTheme';
import { useSegmentation } from '@/hooks/useSegmentation';
import { Header } from '@/components/layout/Header';
import { Stepper } from '@/components/layout/Stepper';
import { Footer } from '@/components/layout/Footer';
import { DisclaimerBar } from '@/components/layout/DisclaimerBar';
import { Dropzone } from '@/components/upload/Dropzone';
import { ReadyState } from '@/components/states/ReadyState';
import { ProcessingState } from '@/components/states/ProcessingState';
import { ResultScreen } from '@/components/states/ResultScreen';
import { ErrorState } from '@/components/states/ErrorState';

export const App: React.FC = () => {
  const { theme, toggleTheme } = useTheme();
  const {
    state,
    selectFile,
    runSegmentation,
    cancelSegmentation,
    tryAgain,
    reset,
  } = useSegmentation();

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground transition-colors duration-150">
      {/* Top Research Disclaimer Bar */}
      <DisclaimerBar />

      {/* Fixed 56px Header with Theme Toggle & About Modal */}
      <Header theme={theme} onToggleTheme={toggleTheme} />

      {/* Stepper Navigation: 01 Upload -> 02 Segment -> 03 Review & Export */}
      <Stepper currentStep={state.step} onReset={reset} />

      {/* Main Content Area */}
      <main className="flex-1 w-full px-4 sm:px-6 py-4 flex flex-col justify-start">
        {state.step === 'idle' && (
          <Dropzone
            onSelectFile={selectFile}
            validationError={
              state.error?.kind === 'validation' ? state.error.message : null
            }
          />
        )}

        {state.step === 'fileSelected' && state.fileMetadata && (
          <ReadyState
            metadata={state.fileMetadata}
            onRun={runSegmentation}
            onReplace={selectFile}
            onRemove={reset}
          />
        )}

        {state.step === 'processing' && state.fileMetadata && (
          <ProcessingState
            metadata={state.fileMetadata}
            onCancel={cancelSegmentation}
          />
        )}

        {state.step === 'success' && state.fileMetadata && state.response && (
          <ResultScreen
            metadata={state.fileMetadata}
            response={state.response}
            onNewImage={reset}
          />
        )}

        {state.step === 'error' && state.error && (
          <ErrorState
            error={state.error}
            onTryAgain={tryAgain}
            onReset={reset}
          />
        )}
      </main>

      {/* Footer with Persistent Medical Disclaimer and Dataset Credit */}
      <Footer />
    </div>
  );
};

export default App;
