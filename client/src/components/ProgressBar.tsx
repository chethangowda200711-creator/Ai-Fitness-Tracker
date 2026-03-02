import React from 'react';

interface ProgressBarProps {
    currentStep: number;
    totalSteps: number;
}

const ProgressBar: React.FC<ProgressBarProps> = ({ currentStep, totalSteps }) => {
    return (
        <div className="flex gap-2 w-full max-w-md mx-auto mb-8">
            {Array.from({ length: totalSteps }).map((_, index) => {
                const stepNumber = index + 1;
                const isActive = stepNumber <= currentStep;

                return (
                    <div
                        key={index}
                        className={`h-1.5 flex-1 rounded-full transition-all duration-500 ${isActive
                                ? 'bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.4)]'
                                : 'bg-slate-100 dark:bg-slate-800'
                            }`}
                    />
                );
            })}
        </div>
    );
};

export default ProgressBar;
