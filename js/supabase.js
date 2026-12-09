
import { createClient } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/+esm';

const SUPABASE_URL = 'https://pslmshndbemxtfhkazjl.supabase.co';
export const SUPABASE_KEY = 'sb_publishable_ty7XlnjsuVBywzzgTWesKw_MMFObSI7';

export const supabase = createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);
