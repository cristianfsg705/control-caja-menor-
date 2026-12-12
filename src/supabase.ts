import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://wxxhkuvogssqiakuorqq.supabase.co';
const supabasePublishableKey = 'sb_publishable_RySs18rAuHTh6DdGCd3ycg_SaQiySMt';

export const supabase = createClient(supabaseUrl, supabasePublishableKey);
