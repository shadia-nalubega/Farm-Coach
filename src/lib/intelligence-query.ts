import { queryOptions } from '@tanstack/react-query';
import { getIntelligence } from './intelligence.functions';
export const intelligenceQuery = queryOptions({ queryKey:['intelligence'],queryFn:()=>getIntelligence(),staleTime:300000 });