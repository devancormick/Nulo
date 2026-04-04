import { createClient } from '@supabase/supabase-js';

const supabaseUrl = 'https://sxbypopfsihmuntucttq.databasepad.com';
const supabaseKey = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCIsImtpZCI6ImI4YzA3Yzk3LTFkMTctNGI3Yy04M2FiLTEyZGY0ODAxNzM3OCJ9.eyJwcm9qZWN0SWQiOiJzeGJ5cG9wZnNpaG11bnR1Y3R0cSIsInJvbGUiOiJhbm9uIiwiaWF0IjoxNzc3NDkzMDE0LCJleHAiOjIwOTI4NTMwMTQsImlzcyI6ImZhbW91cy5kYXRhYmFzZXBhZCIsImF1ZCI6ImZhbW91cy5jbGllbnRzIn0.U9ucWKaj7eR1zWIgi3mDmQr2pCVqu4n167goYAwHYOo';

const supabase = createClient(supabaseUrl, supabaseKey, {
  db: { schema: 'prj_UBbYe52dnGoo' },
});

export { supabase };