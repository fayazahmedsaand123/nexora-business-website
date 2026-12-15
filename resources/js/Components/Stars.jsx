import { Star } from 'lucide-react';

export default function Stars({ rating = 5, size = 15 }) {
    return (
        <div className="flex gap-0.5">
            {Array.from({ length: 5 }).map((_, i) => (
                <Star
                    key={i}
                    size={size}
                    className={i < rating ? 'fill-accent text-accent' : 'text-line'}
                />
            ))}
        </div>
    );
}
