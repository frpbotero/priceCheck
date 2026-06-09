export interface CategoryStyle {
  emoji: string;
  bg: string;
}

const CATEGORY_STYLES: Record<string, CategoryStyle> = {
  'Hortifruti':            { emoji: '🥦', bg: 'bg-green-100' },
  'Grãos e Cereais':       { emoji: '🌾', bg: 'bg-amber-100' },
  'Arroz & Grãos':         { emoji: '🌾', bg: 'bg-amber-100' },
  'Leguminosas':           { emoji: '🫘', bg: 'bg-amber-100' },
  'Óleos e Gorduras':      { emoji: '🫒', bg: 'bg-yellow-100' },
  'Temperos e Condimentos':{ emoji: '🧂', bg: 'bg-orange-100' },
  'Matinais e Café':       { emoji: '☕', bg: 'bg-stone-100' },
  'Café':                  { emoji: '☕', bg: 'bg-stone-100' },
  'Massas e Molhos':       { emoji: '🍝', bg: 'bg-red-100' },
  'Farinhas e Grãos Moídos':{ emoji: '🌾', bg: 'bg-stone-100' },
  'Enlatados e Conservas': { emoji: '🥫', bg: 'bg-red-100' },
  'Biscoitos e Snacks':    { emoji: '🍪', bg: 'bg-orange-100' },
  'Açougue e Peixaria':    { emoji: '🥩', bg: 'bg-red-100' },
  'Frios e Laticínios':    { emoji: '🥛', bg: 'bg-sky-100' },
  'Laticínios':            { emoji: '🥛', bg: 'bg-sky-100' },
  'Padaria e Confeitaria': { emoji: '🍞', bg: 'bg-amber-100' },
  'Bebidas':               { emoji: '🥤', bg: 'bg-blue-100' },
  'Congelados':            { emoji: '🧊', bg: 'bg-cyan-100' },
  'Higiene Pessoal':       { emoji: '🧴', bg: 'bg-purple-100' },
  'Limpeza e Utilidades':  { emoji: '🧹', bg: 'bg-indigo-100' },
};

const DEFAULT_STYLE: CategoryStyle = { emoji: '🛒', bg: 'bg-slate-100' };

export function getCategoryStyle(category: string): CategoryStyle {
  return CATEGORY_STYLES[category] ?? DEFAULT_STYLE;
}
