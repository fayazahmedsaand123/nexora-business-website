import { forwardRef } from 'react';

const TextInput = forwardRef(function TextInput({ className = '', ...props }, ref) {
    return (
        <input
            ref={ref}
            className={`w-full rounded-xl border border-line bg-surface px-4 py-2.5 text-sm text-content outline-none transition placeholder:text-muted/60 focus:border-primary focus:ring-2 focus:ring-primary/20 ${className}`}
            {...props}
        />
    );
});

export default TextInput;
