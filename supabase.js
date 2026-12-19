import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://pducnisvmxymkmtnklbq.supabase.co';

const supabaseKey = 'sb_publishable_mYsSjKjEqNoeSoTKU3YUfA_sLQHvZK9';

export const supabase = createClient(
  supabaseUrl,
  supabaseKey
);
