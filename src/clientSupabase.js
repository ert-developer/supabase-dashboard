
import { createClient } from "@supabase/supabase-js";

const supabaseUrl = "https://nhpwrchoymysnmcuhiaj.supabase.co";
const supabaseAnonKey = "sb_publishable_daEVugFXEAs12SX-fQ9_Wg_JAx77dwU";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);