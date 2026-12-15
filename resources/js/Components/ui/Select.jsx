import { forwardRef } from 'react';

const Select = forwardRef(function Select({ className = '', children, ...props }, ref) {
    return (
        <select
            ref={ref}
            className={`w-full rounded-xl border border-line bg-surface px-4 py-2.5 text-sm text-content outline-none transition focus:border-primary focus:ring-2 focus:ring-primary/20 ${className}`}
            {...props}
        >
            {children}
        </select>
    );
});

export default Select;
