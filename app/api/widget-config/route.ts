import {NextResponse} from 'next/server';
import {loadSettings} from '../../../lib/server/db';
import {allowedStoreId} from '../../../lib/server/store-scope';

// Static storefront CSS only. Never populate these rules from merchant input.
const gridMobileCss = `
/* Llama Maestra | Entrega en la grilla de productos */
@media (max-width: 767px) {
  .item-product .lh-grid[data-llega-hoy-grid] {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    width: fit-content;
    max-width: 100%;
    box-sizing: border-box;
    padding: 5px 4px 5px 22px;
    gap: 3px 4px;
    position: relative;
    font-size: 10px;
    line-height: 1.3;
  }
  .item-product .lh-grid[data-llega-hoy-grid] svg {
    position: absolute;
    left: 4px;
    top: 5px;
    width: 14px;
    height: 14px;
  }
  .item-product .lh-grid .lh-grid-label {
    min-width: 0;
    white-space: normal;
    overflow-wrap: anywhere;
  }
  .item-product .lh-grid .lh-grid-badge {
    font-size: 7.5px;
    padding: 3px 4px;
    white-space: nowrap;
  }
}
`;

// Public read-only endpoint. NEVER return store identifiers, API keys or admin credentials.
export async function GET(request:Request) {
  try {
    const requested=new URL(request.url).searchParams.get('store_id');
    const storeId=requested?(allowedStoreId(requested) ?? undefined):undefined;
    if(requested&&!storeId)return NextResponse.json({enabled:false},{status:400,headers:{'Access-Control-Allow-Origin':'*','Cache-Control':'no-store'}});
    const s=await loadSettings(storeId);
    return NextResponse.json({
      ...(storeId==='2484130' ? {gridMobileCss} : {}),
      enabled:s.enabled,cutoff:s.cutoff,days:s.days,badge:s.badge,bg:s.bg,accent:s.accent,badgeBg:s.badgeBg,urgent:s.urgent,threshold:s.threshold,critical:s.critical,free:s.free,freeMinAmount:s.freeMinAmount,blockedDates:s.blockedDates,timezone:'America/Argentina/Buenos_Aires'}, {headers:{'Cache-Control':'public, s-maxage=30, stale-while-revalidate=30','Access-Control-Allow-Origin':'*'}});
  } catch (error) {
    console.error('Public widget configuration:',error);
    return NextResponse.json({enabled:false}, {status:503,headers:{'Cache-Control':'no-store','Access-Control-Allow-Origin':'*'}});
  }
}
