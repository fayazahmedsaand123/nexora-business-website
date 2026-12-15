const variants = {
    primary: 'btn-primary',
    secondary: 'btn-secondary',
    outline: 'btn-outline',
    ghost: 'btn-ghost',
};

const sizes = {
    sm: '!px-4 !py-2 text-xs',
    md: '',
    lg: '!px-7 !py-3.5 text-base',
};

export default function Button({
    as: Component = 'button',
    variant = 'primary',
    size = 'md',
    className = '',
    children,
    ...props
}) {
    return (
        <Component
            className={`${variants[variant] ?? variants.primary} ${sizes[size] ?? ''} ${className}`}
            {...props}
        >
            {children}
        </Component>
    );
}
