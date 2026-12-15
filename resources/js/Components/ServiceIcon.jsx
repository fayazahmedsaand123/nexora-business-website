import {
    BarChart3,
    Briefcase,
    Code,
    Server,
    ShieldCheck,
    TrendingUp,
} from 'lucide-react';

const iconMap = {
    briefcase: Briefcase,
    code: Code,
    'trending-up': TrendingUp,
    server: Server,
    'bar-chart': BarChart3,
    'shield-check': ShieldCheck,
};

export default function ServiceIcon({ name, size = 20, className }) {
    const Icon = iconMap[name] || Briefcase;
    return <Icon size={size} className={className} />;
}
