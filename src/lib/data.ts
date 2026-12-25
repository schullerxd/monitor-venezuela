import type { DebtData, PoliticsData, PolymarketData, UsRelationsData } from './types';
import debtJson from '@/data/debt.json';
import politicsJson from '@/data/politics.json';
import polymarketJson from '@/data/polymarket.json';
import usRelationsJson from '@/data/us-relations.json';

// Sin "as": así TypeScript comprueba la forma de los JSON editados a mano.
export const politics: PoliticsData = politicsJson;
export const debt: DebtData = debtJson;
export const polymarket: PolymarketData = polymarketJson;
export const usRelations: UsRelationsData = usRelationsJson;
