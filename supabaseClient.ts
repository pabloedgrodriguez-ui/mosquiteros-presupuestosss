import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://hrotoqgqfpityzstznxj.supabase.co';
// Restauramos la clave publishable proporcionada originalmente.
// Si esta no funciona, por favor verificar en Supabase > Project Settings > API > anon public key
const supabaseKey = 'sb_publishable_nyC76satttrLJQmNewrUWw_6pRRA3wb';

export const supabase = createClient(supabaseUrl, supabaseKey);