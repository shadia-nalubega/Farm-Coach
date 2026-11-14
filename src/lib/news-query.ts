import { queryOptions } from '@tanstack/react-query';
import { getNews } from './news.functions';

export const newsQuery = queryOptions({ queryKey: ['east-african-agricultural-news'], queryFn: () => getNews(), staleTime: 300000 });
export const newsCategories = ['Agricultural Research and Innovation', 'Crop Farming', 'Livestock and Poultry', 'Agricultural Markets and Trade', 'Climate-Smart Agriculture', 'Government Policies and Programmes', 'Agribusiness and Investment', 'Farmer Success Stories', 'Training, Grants and Opportunities'] as const;
export function newsDate(value: string) { return new Intl.DateTimeFormat('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'UTC' }).format(new Date(value)); }
export function newsUpdated(value: string) { return `${value.replace('T', ' ').slice(0, 16)} UTC`; }
