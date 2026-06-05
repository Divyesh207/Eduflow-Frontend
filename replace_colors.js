import fs from 'fs';
import path from 'path';

const SRC_DIR = path.resolve('./src');

const replacements = [
    { regex: /text-gray-900\s+dark:text-white/g, replacement: 'text-text' },
    { regex: /text-gray-800\s+dark:text-white/g, replacement: 'text-text' },
    { regex: /text-gray-900\s+dark:text-gray-100/g, replacement: 'text-text' },
    { regex: /text-gray-800\s+dark:text-gray-[1-2]00/g, replacement: 'text-text' },
    { regex: /text-gray-900\s+dark:text-gray-[2-3]00/g, replacement: 'text-text' },
    { regex: /text-gray-900/g, replacement: 'text-text' },
    { regex: /dark:text-white/g, replacement: 'dark:text-text' },
    // Muted text
    { regex: /text-gray-700\s+dark:text-gray-300/g, replacement: 'text-text-muted' },
    { regex: /text-gray-600\s+dark:text-gray-400/g, replacement: 'text-text-muted' },
    { regex: /text-gray-500\s+dark:text-gray-400/g, replacement: 'text-text-muted' },
    { regex: /text-gray-400\s+dark:text-gray-500/g, replacement: 'text-text-muted' },
    { regex: /text-gray-500\s+hover:text-gray-900/g, replacement: 'text-text-muted hover:text-text' },
    // Backgrounds
    { regex: /bg-white\s+dark:bg-gray-[89]00/g, replacement: 'bg-surface' },
    { regex: /bg-white\s+dark:bg-gray-[89]50/g, replacement: 'bg-surface' },
    { regex: /bg-gray-50\s+dark:bg-gray-[89]00/g, replacement: 'bg-background' },
    // Backgrounds with opacity
    { regex: /bg-white\/50\s+dark:bg-gray-800\/50/g, replacement: 'bg-surface/50' },
    { regex: /bg-gray-50\/50\s+dark:bg-gray-800\/50/g, replacement: 'bg-background/50' },
    { regex: /bg-white\/80\s+dark:bg-gray-900\/80/g, replacement: 'bg-surface/80' },
    // Borders
    { regex: /border-gray-[1-3]00\s+dark:border-gray-[6-8]00/g, replacement: 'border-border' },
    // Hover backgrounds
    { regex: /hover:bg-gray-[50|100]\s+dark:hover:bg-gray-[7|8]00/g, replacement: 'hover:bg-surface-hover' },
    { regex: /hover:bg-white\s+dark:hover:bg-gray-800/g, replacement: 'hover:bg-surface-hover' },
    // Other common patterns
    { regex: /text-black\s+dark:text-white/g, replacement: 'text-text' }
];

function walk(dir) {
    const files = fs.readdirSync(dir);
    for (const file of files) {
        const filePath = path.join(dir, file);
        const stat = fs.statSync(filePath);
        if (stat.isDirectory()) {
            walk(filePath);
        } else if (filePath.endsWith('.tsx') || filePath.endsWith('.ts')) {
            let content = fs.readFileSync(filePath, 'utf8');
            let original = content;
            
            for (const { regex, replacement } of replacements) {
                content = content.replace(regex, replacement);
            }
            
            if (content !== original) {
                fs.writeFileSync(filePath, content, 'utf8');
                console.log(`Updated ${filePath}`);
            }
        }
    }
}

walk(SRC_DIR);
console.log('Done replacing hardcoded colors.');
