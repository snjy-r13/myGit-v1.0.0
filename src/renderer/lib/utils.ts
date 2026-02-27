import { formatDistanceToNow } from 'date-fns';

export function timeAgo(date: string | Date): string {
    return formatDistanceToNow(new Date(date), { addSuffix: true });
}

export function truncate(str: string, maxLength: number): string {
    if (str.length <= maxLength) return str;
    return str.slice(0, maxLength) + '…';
}

export function formatNumber(n: number): string {
    if (n >= 1000000) return (n / 1000000).toFixed(1) + 'M';
    if (n >= 1000) return (n / 1000).toFixed(1) + 'k';
    return n.toString();
}

export function getLanguageColor(language: string | null): string {
    const colors: Record<string, string> = {
        JavaScript: '#f1e05a',
        TypeScript: '#3178c6',
        Python: '#3572a5',
        Java: '#b07219',
        'C++': '#f34b7d',
        C: '#555555',
        'C#': '#178600',
        Go: '#00ADD8',
        Rust: '#dea584',
        Ruby: '#701516',
        PHP: '#4F5D95',
        Swift: '#F05138',
        Kotlin: '#A97BFF',
        Dart: '#00B4AB',
        Shell: '#89e051',
        HTML: '#e34c26',
        CSS: '#563d7c',
        Vue: '#41b883',
        Svelte: '#ff3e00',
        Lua: '#000080',
        Perl: '#0298c3',
        R: '#198CE7',
        Scala: '#c22d40',
        Haskell: '#5e5086',
        Elixir: '#6e4a7e',
        Clojure: '#db5855',
    };
    return colors[language || ''] || '#8b8b8b';
}

export function cn(...classes: (string | boolean | undefined | null)[]): string {
    return classes.filter(Boolean).join(' ');
}

export function debounce<T extends (...args: any[]) => void>(fn: T, delay: number): T {
    let timer: ReturnType<typeof setTimeout>;
    return ((...args: any[]) => {
        clearTimeout(timer);
        timer = setTimeout(() => fn(...args), delay);
    }) as T;
}

export function copyToClipboard(text: string): Promise<void> {
    return navigator.clipboard.writeText(text);
}
