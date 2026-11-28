const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const { createClient } = require('@supabase/supabase-js');

const required = ['SUPABASE_URL', 'SUPABASE_ANON_KEY', 'SUPABASE_SERVICE_ROLE_KEY'];
for (const name of required) {
  if (!process.env[name]) {
    console.error('Missing required environment variable:', name);
    process.exit(1);
  }
}
const supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SERVICE_ROLE_KEY, {
  auth: { autoRefreshToken: false, persistSession: false }
});
const app = express();
app.set('trust proxy', 1);
app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
const allowedOrigins = (process.env.ALLOWED_ORIGIN || 'https://himonbaruah-prog.github.io')
  .split(',').map(value => value.trim()).filter(Boolean);
app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    return callback(new Error('Origin not allowed by CORS'));
  },
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json({ limit: '1mb' }));
app.use('/api/', rateLimit({ windowMs: 15 * 60 * 1000, limit: 180, standardHeaders: 'draft-7', legacyHeaders: false }));

app.get('/health', (_req, res) => res.json({ ok: true, service: 'AARAMBH API' }));
app.get('/api/config', (_req, res) => res.json({
  supabaseUrl: process.env.SUPABASE_URL,
  supabaseAnonKey: process.env.SUPABASE_ANON_KEY
}));
app.get('/api/projects', async (_req, res) => {
  const { data, error } = await supabase.from('projects')
    .select('id,title,category,description,image_url,project_url')
    .eq('published', true).order('created_at', { ascending: false });
  if (error) return res.status(500).json({ error: 'Could not load projects.' });
  return res.json(data || []);
});

async function requireAdmin(req, res, next) {
  try {
    const header = req.headers.authorization || '';
    const token = header.startsWith('Bearer ') ? header.slice(7) : '';
    if (!token) return res.status(401).json({ error: 'Please sign in as admin.' });
    const { data: userData, error: userError } = await supabase.auth.getUser(token);
    if (userError || !userData.user) return res.status(401).json({ error: 'Your session is invalid. Please sign in again.' });
    const { data: admin, error: adminError } = await supabase.from('admins')
      .select('user_id').eq('user_id', userData.user.id).maybeSingle();
    if (adminError || !admin) return res.status(403).json({ error: 'Admin access only.' });
    req.adminUser = userData.user;
    next();
  } catch (_error) {
    return res.status(500).json({ error: 'Could not verify admin access.' });
  }
}
app.get('/api/admin/projects', requireAdmin, async (_req, res) => {
  const { data, error } = await supabase.from('projects').select('*').order('created_at', { ascending: false });
  if (error) return res.status(500).json({ error: 'Could not load admin projects.' });
  res.json(data || []);
});
function cleanProject(body) {
  const title = String(body.title || '').trim();
  const category = String(body.category || '').trim();
  const description = String(body.description || '').trim();
  const image_url = String(body.image_url || '').trim();
  const project_url = String(body.project_url || '').trim();
  const published = body.published !== false;
  if (!title || title.length > 90) throw new Error('Project title is required (maximum 90 characters).');
  if (!['Websites', 'Entertainment', 'Business', 'Design'].includes(category)) throw new Error('Choose a valid category.');
  if (!description || description.length > 240) throw new Error('Description is required (maximum 240 characters).');
  for (const value of [image_url, project_url]) {
    if (value && !/^https?:\/\//i.test(value)) throw new Error('Image and project links must start with http:// or https://.');
  }
  return { title, category, description, image_url: image_url || null, project_url: project_url || null, published };
}
app.post('/api/admin/projects', requireAdmin, async (req, res) => {
  let project;
  try { project = cleanProject(req.body); } catch (e) { return res.status(400).json({ error: e.message }); }
  const { data, error } = await supabase.from('projects').insert(project).select().single();
  if (error) return res.status(500).json({ error: 'Could not save project.' });
  res.status(201).json(data);
});
app.put('/api/admin/projects/:id', requireAdmin, async (req, res) => {
  let project;
  try { project = cleanProject(req.body); } catch (e) { return res.status(400).json({ error: e.message }); }
  const { data, error } = await supabase.from('projects').update({ ...project, updated_at: new Date().toISOString() })
    .eq('id', req.params.id).select().maybeSingle();
  if (error) return res.status(500).json({ error: 'Could not update project.' });
  if (!data) return res.status(404).json({ error: 'Project not found.' });
  res.json(data);
});
app.delete('/api/admin/projects/:id', requireAdmin, async (req, res) => {
  const { error, count } = await supabase.from('projects').delete({ count: 'exact' }).eq('id', req.params.id);
  if (error) return res.status(500).json({ error: 'Could not delete project.' });
  res.json({ ok: true, deleted: count });
});
app.use((err, _req, res, _next) => {
  if (err.message === 'Origin not allowed by CORS') return res.status(403).json({ error: 'Origin not allowed.' });
  console.error(err);
  res.status(500).json({ error: 'Unexpected server error.' });
});
const port = process.env.PORT || 10000;
app.listen(port, () => console.log('AARAMBH API listening on port', port));
