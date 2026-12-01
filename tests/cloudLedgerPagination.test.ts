import {afterEach,beforeEach,describe,expect,it,vi} from 'vitest';
import {confirmedDrafts,pendingDrafts,ownerKey} from '../server/iphone/bridge';

const fixture=(n:number)=>({
  id:'00000000-0000-4000-8000-'+String(n).padStart(12,'0'),
  created_at:new Date(Date.UTC(2026,10,1,0,n)).toISOString(),
  reviewed_at:new Date(Date.UTC(2026,10,1,0,n)).toISOString()
});
const mockFetch=vi.fn();
beforeEach(()=>{
  vi.stubEnv('IPHONE_REVIEW_TOKEN','A'.repeat(64));
  vi.stubEnv('SUPABASE_URL','https://fixture.supabase.co');
  vi.stubEnv('SUPABASE_SERVICE_ROLE_KEY','synthetic-fixture');
  mockFetch.mockReset();vi.stubGlobal('fetch',mockFetch);
});
afterEach(()=>{vi.unstubAllGlobals();vi.unstubAllEnvs();});

function serve(count:number,status:'pending'|'confirmed'){
  const rows=Array.from({length:count},(_,i)=>fixture(i+1));
  mockFetch.mockImplementation(async(input:URL)=>{
    const params=new URL(input).searchParams;
    expect(params.get('owner_key')).toBe('eq.'+ownerKey());
    expect(params.get('status')).toBe('eq.'+status);
    expect(params.get('order')).toBe('id.asc');
    const cursor=params.get('id')?.slice(3)||'';
    return Response.json(rows.filter(row=>row.id>cursor).slice(0,100));
  });
  return rows;
}
describe('private Cloud ledger pagination',()=>{
  it('returns every pending item above the old 50-row limit',async()=>{
    const rows=serve(58,'pending');
    expect((await pendingDrafts()).map(x=>x.id)).toEqual(rows.reverse().map(x=>x.id));
  });
  it('returns every confirmed row above the old 500-row limit',async()=>{
    const rows=serve(501,'confirmed');
    expect((await confirmedDrafts()).map(x=>x.id)).toEqual(rows.reverse().map(x=>x.id));
    expect(mockFetch).toHaveBeenCalledTimes(7);
  });
  it('rejects a repeated cursor instead of hanging or reporting success',async()=>{
    mockFetch.mockImplementation(async()=>Response.json([fixture(1)]));
    await expect(pendingDrafts()).rejects.toThrow('INVALID_LEDGER_CURSOR');
  });
  it('does not return an incomplete ledger if a later page fails',async()=>{
    mockFetch.mockResolvedValueOnce(Response.json([fixture(1)]))
      .mockResolvedValueOnce(new Response('',{status:503}));
    await expect(pendingDrafts()).rejects.toThrow('DATABASE_ERROR_503');
  });
});