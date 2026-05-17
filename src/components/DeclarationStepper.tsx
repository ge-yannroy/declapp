import MIcon from './MIcon';

export type StepStatus = 'completed' | 'warning' | 'active' | 'disabled' | 'error';

export interface Step {
  id: string;
  label: string;
  status: StepStatus;
}

interface DeclarationStepperProps {
  steps: Step[];
  onStepClick: (stepId: string) => void;
  currentStepId?: string;
}

const StepIcon = ({ status }: { status: StepStatus }) => {
  if (status === 'completed') return (
    <div className="ge-stepper-icon success"><MIcon name="check" size={14} /></div>
  );
  if (status === 'error') return (
    <div className="ge-stepper-icon error"><MIcon name="cancel" size={14} filled /></div>
  );
  if (status === 'warning' || status === 'active') return (
    <div className="ge-stepper-icon warning"><MIcon name="warning" size={14} /></div>
  );
  return (
    <div className="ge-stepper-icon disabled">○</div>
  );
};

const DeclarationStepper = ({ steps, onStepClick, currentStepId }: DeclarationStepperProps) => (
  <div className="flex flex-col">
    {steps.map((step, i) => {
      const isActive = currentStepId ? step.id === currentStepId : step.status === 'active';

      return (
      <div key={step.id}>
        <button
          onClick={() => step.status !== 'disabled' && onStepClick(step.id)}
          className={`ge-stepper-item w-full text-left ${
            isActive ? 'active' : ''
          } ${step.status === 'completed' ? 'completed' : ''} ${
            step.status === 'disabled' ? 'disabled' : ''
          }`}
        >
          <StepIcon status={step.status} />
          <span>{step.label}</span>
        </button>
        {i < steps.length - 1 && <div className="ge-stepper-line" />}
      </div>
      );
    })}
  </div>
);

export default DeclarationStepper;
