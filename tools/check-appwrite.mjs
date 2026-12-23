import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const CONFIG_PATH = path.join(ROOT, 'assets', 'js', 'config.js');
const ENV_PATH = path.join(ROOT, '.env.audit');
const SITE_ORIGIN = 'https://dborhansk.github.io';
const EXPECTED_HOST = 'dborhansk.github.io';

const TABLES = {
  site_profile: ['headline_fa','headline_en','bio_fa','bio_en','location_fa','location_en','focus_fa','focus_en','skills_fa','skills_en','telegram_url','linkedin_url','github_url','email','resume_url'],
  services: ['title_fa','title_en','description_fa','description_en','icon','sort_order','is_published'],
  projects: ['title_fa','title_en','summary_fa','summary_en','description_fa','description_en','category','stack','project_url','repo_url','cover_url','cover_file_id','icon','is_published','sort_order'],
  orders: ['public_code','client_name','email','telegram','service_key','budget_key','deadline_key','title','description','locale','attachment_path','customer_user_id'],
  order_messages: ['order_id','sender_id','sender_role','sender_name','body','attachments_json'],
  order_admin: ['status','quote','admin_note','delivery_message','delivery_url','delivery_path'],
  feedback_inbox: ['name','kind','message','locale'],
  feedback_admin: ['status'],
  public_feedback: ['name','kind','message','locale'],
  contact_messages: ['name','email','subject','message','locale'],
  message_admin: ['status','owner_reply']
};

const EXPECTED_FUNCTIONS = {
  order_chat: {
    execute: 'any',
    scopes: ['rows.read','rows.write','files.read','tokens.write'],
    variables: ['BORHAN_OWNER_USER_ID','BORHAN_DATABASE_ID','BORHAN_BUCKET_ID']
  },
  delivery_link: {
    execute: 'owner',
    scopes: ['tokens.write'],
    variables: ['BORHAN_OWNER_USER_ID','BORHAN_BUCKET_ID']
  }
};

const checks = [];
let hardFailures = 0;
let warnings = 0;

function report(status, label, details = '') {
  const icon = status === 'PASS' ? '[ OK ]' : status === 'WARN' ? '[ !! ]' : '[FAIL]';
  console.log(`${icon} ${label}${details ? ` — ${details}` : ''}`);
  checks.push({ status, label, details });
  if (status === 'FAIL') hardFailures++;
  if (status === 'WARN') warnings++;
}

function parseEnv(file) {
  const out = {};
  if (!fs.existsSync(file)) return out;
  for (const raw of fs.readFileSync(file, 'utf8').split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const i = line.indexOf('=');
    if (i < 1) continue;
    const key = line.slice(0, i).trim();
    let value = line.slice(i + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) value = value.slice(1, -1);
    out[key] = value;
  }
  return out;
}

function parseConfig(source) {
  const names = ['appwriteEndpoint','appwriteProjectId','appwriteDatabaseId','appwriteOwnerUserId','appwriteBucketId','appwriteDeliveryFunctionId','appwriteChatFunctionId'];
  const result = {};
  for (const name of names) {
    const match = source.match(new RegExp(`\\b${name}\\s*:\\s*['\"]([^'\"]*)['\"]`));
    if (match) result[name] = match[1];
  }
  return result;
}

function listOf(data, keys) {
  for (const key of keys) if (Array.isArray(data?.[key])) return data[key];
  return [];
}

function safeText(value) {
  return String(value ?? '').replace(/[\r\n\t]/g, ' ').slice(0, 180);
}

async function request(endpoint, projectId, apiKey, route) {
  const response = await fetch(`${endpoint.replace(/\/$/, '')}${route}`, {
    method: 'GET',
    headers: {
      'X-Appwrite-Project': projectId,
      'X-Appwrite-Key': apiKey,
      'Content-Type': 'application/json'
    },
    signal: AbortSignal.timeout(20000)
  });
  const raw = await response.text();
  let body;
  try { body = raw ? JSON.parse(raw) : {}; } catch { body = { message: raw }; }
  if (!response.ok) {
    const error = new Error(`${response.status} ${body.type || ''} ${body.message || response.statusText}`.trim());
    error.status = response.status;
    throw error;
  }
  return body;
}

function checkPermission(items, expected, ownerId) {
  const values = Array.isArray(items) ? items.map(String).map(x => x.toLowerCase()) : [];
  if (expected === 'any') return values.some(x => x === 'any' || x === 'anyone');
  return values.some(x => x.includes(ownerId.toLowerCase()) || x === 'users');
}

async function main() {
  console.log('\nBorhan_SK — گزارش بررسی اتصال Appwrite و GitHub Pages');
  console.log('این ابزار فقط GET می‌زند؛ هیچ تغییری در پروژه ایجاد نمی‌کند.\n');

  if (!fs.existsSync(CONFIG_PATH)) {
    report('FAIL', 'فایل assets/js/config.js', 'پوشه فعلی ریشه پروژه سایت نیست یا فایل وجود ندارد.');
    return finish();
  }
  const configSource = fs.readFileSync(CONFIG_PATH, 'utf8');
  const cfg = parseConfig(configSource);
  const env = parseEnv(ENV_PATH);
  const apiKey = env.APPWRITE_API_KEY || process.env.APPWRITE_API_KEY || '';

  const requiredConfig = ['appwriteEndpoint','appwriteProjectId','appwriteDatabaseId','appwriteOwnerUserId','appwriteBucketId','appwriteDeliveryFunctionId','appwriteChatFunctionId'];
  const missing = requiredConfig.filter(k => !cfg[k] || cfg[k].includes('YOUR_'));
  report(missing.length ? 'FAIL' : 'PASS', 'مقادیر عمومی config.js', missing.length ? `مقادیر ناقص: ${missing.join(', ')}` : 'Endpoint، Project، Database، Owner، Bucket و Function IDها موجودند.');

  const secretLeak = /(APPWRITE_API_KEY|x-appwrite-key|secret\s*[:=])/i.test(configSource);
  report(secretLeak ? 'FAIL' : 'PASS', 'عدم قرارگیری API Key در config.js', secretLeak ? 'احتمال وجود کلید یا Secret در فایل عمومی؛ پیش از انتشار آن را حذف کن.' : 'در فایل config.js نشانه‌ای از API Key پیدا نشد.');

  const gitignore = fs.existsSync(path.join(ROOT, '.gitignore')) ? fs.readFileSync(path.join(ROOT, '.gitignore'), 'utf8') : '';
  const envIgnored = /(^|\n)\.env($|\n)/m.test(gitignore) || /(^|\n)\.env\.\*($|\n)/m.test(gitignore);
  report(envIgnored ? 'PASS' : 'WARN', 'محافظت از فایل .env.audit در Git', envIgnored ? '.env یا الگوی .env.* در .gitignore قرار دارد.' : 'الگوی .env.* را به .gitignore اضافه کن.');

  if (!apiKey || apiKey.includes('PASTE_') || apiKey.includes('YOUR_')) {
    report('FAIL', 'کلید API محلی برای بررسی آنلاین', 'در فایل .env.audit مقدار APPWRITE_API_KEY را با یک کلید موقت فقط‌خواندنی پر کن. کلید در خروجی نمایش داده نمی‌شود.');
    await checkLiveSite(cfg);
    return finish();
  }

  if (!cfg.appwriteEndpoint || !cfg.appwriteProjectId) {
    report('FAIL', 'تنظیم Endpoint و Project ID', 'ابتدا مقادیر config.js را کامل کن.');
    await checkLiveSite(cfg);
    return finish();
  }

  const api = (route) => request(cfg.appwriteEndpoint, cfg.appwriteProjectId, apiKey, route);
  let project = null;

  try {
    project = await api('/project');
    report('PASS', 'اتصال به پروژه Appwrite', `پروژه پاسخ داد${project.name ? `: ${safeText(project.name)}` : ''}.`);
    if (project.$id && project.$id !== cfg.appwriteProjectId) report('FAIL', 'تطبیق Project ID', 'شناسه پروژه در config.js با پاسخ Appwrite یکسان نیست.');
  } catch (e) {
    report('FAIL', 'اتصال به پروژه Appwrite', `${safeText(e.message)}؛ احتمالاً Project ID، Endpoint یا Scope کلید اشتباه است.`);
  }

  if (project) {
    const auths = project.auths || project.authMethods || project.authenticationMethods;
    if (auths && (typeof auths === 'object' || Array.isArray(auths))) {
      const isAuthOn = (id, ...aliases) => Array.isArray(auths)
        ? auths.includes(id) || aliases.some(alias => auths.includes(alias))
        : Boolean(auths[id] ?? aliases.map(alias => auths[alias]).find(value => value !== undefined));
      const anonymous = isAuthOn('anonymous');
      const emailPassword = isAuthOn('email-password', 'emailPassword', 'email_password');
      report(anonymous ? 'PASS' : 'WARN', 'Auth: نشست مهمان (Anonymous)', anonymous ? 'فعال است.' : 'در تنظیمات Auth باید فعال شود.');
      report(emailPassword ? 'PASS' : 'WARN', 'Auth: ایمیل و رمز عبور', emailPassword ? 'فعال است.' : 'برای ورود مالک باید فعال شود.');
    } else {
      report('WARN', 'تنظیمات Auth', 'از پاسخ عمومی پروژه قابل تشخیص نبود؛ در Console → Auth → Settings، Anonymous و Email/Password را بررسی کن.');
    }
  }

  // Confirm the deployed Web platform, which is needed for browser SDK requests from GitHub Pages.
  try {
    const data = await api('/project/platforms?queries%5B%5D=limit(100)');
    const platforms = listOf(data, ['platforms']);
    const found = platforms.some(p => String(p.hostname || p.domain || '').toLowerCase() === EXPECTED_HOST);
    report(found ? 'PASS' : 'FAIL', 'Appwrite Web Platform برای GitHub Pages', found ? `${EXPECTED_HOST} ثبت شده است.` : `hostname ${EXPECTED_HOST} در پلتفرم‌های پروژه پیدا نشد؛ Add a platform → Web لازم است.`);
  } catch (e) {
    report('WARN', 'خواندن Web Platforms', `${safeText(e.message)}؛ کلید ممکن است به platforms.read نیاز داشته باشد.`);
  }

  // Owner account existence. Do not print or expose the account email/name.
  try {
    const owner = await api(`/users/${encodeURIComponent(cfg.appwriteOwnerUserId)}`);
    report(owner?.$id === cfg.appwriteOwnerUserId ? 'PASS' : 'FAIL', 'حساب مالک در Appwrite Auth', owner?.$id === cfg.appwriteOwnerUserId ? 'شناسه مالک در پروژه پیدا شد.' : 'پاسخ Appwrite با شناسه مالک تطبیق ندارد.');
  } catch (e) {
    report('FAIL', 'حساب مالک در Appwrite Auth', `${safeText(e.message)}؛ users.read لازم است یا شناسه مالک صحیح نیست.`);
  }

  // Database and table/column completeness.
  try {
    const db = await api(`/tablesdb/${encodeURIComponent(cfg.appwriteDatabaseId)}`);
    report(db?.$id === cfg.appwriteDatabaseId ? 'PASS' : 'WARN', 'TablesDB Database', `دیتابیس ${cfg.appwriteDatabaseId} قابل خواندن است.`);
    for (const [tableId, requiredColumns] of Object.entries(TABLES)) {
      try {
        const table = await api(`/tablesdb/${encodeURIComponent(cfg.appwriteDatabaseId)}/tables/${encodeURIComponent(tableId)}`);
        const columnData = await api(`/tablesdb/${encodeURIComponent(cfg.appwriteDatabaseId)}/tables/${encodeURIComponent(tableId)}/columns?queries%5B%5D=limit(100)`);
        const columns = listOf(columnData, ['columns']);
        const names = new Set(columns.map(c => c.key || c.$id));
        const missingCols = requiredColumns.filter(c => !names.has(c));
        const failedCols = columns.filter(c => c.status && c.status !== 'available').map(c => `${c.key}:${c.status}`);
        if (missingCols.length || failedCols.length || table.enabled === false) {
          report('FAIL', `جدول ${tableId}`, [missingCols.length ? `ستون‌های مفقود: ${missingCols.join(', ')}` : '', failedCols.length ? `ستون‌های آماده‌نشده: ${failedCols.join(', ')}` : '', table.enabled === false ? 'جدول غیرفعال است' : ''].filter(Boolean).join(' | '));
        } else {
          report('PASS', `جدول ${tableId}`, `${requiredColumns.length} ستون موردنیاز موجود و فعال است.`);
        }
      } catch (e) {
        report('FAIL', `جدول ${tableId}`, safeText(e.message));
      }
    }
  } catch (e) {
    report('FAIL', 'دیتابیس TablesDB', `${safeText(e.message)}؛ databases.read لازم است و شناسه باید borhan_sk باشد.`);
  }

  // Required index for private conversations.
  try {
    const indexesData = await api(`/tablesdb/${encodeURIComponent(cfg.appwriteDatabaseId)}/tables/order_messages/indexes?queries%5B%5D=limit(100)`);
    const indexes = listOf(indexesData, ['indexes']);
    const hasOrderIndex = indexes.some(i => (i.key || i.$id) === 'order_id_index' && (!i.status || i.status === 'available'));
    report(hasOrderIndex ? 'PASS' : 'FAIL', 'ایندکس پیام‌های سفارش', hasOrderIndex ? 'order_id_index موجود و آماده است.' : 'ایندکس order_id_index برای جست‌وجوی پیام‌ها موجود نیست یا آماده نشده است.');
  } catch (e) {
    report('WARN', 'بررسی ایندکس پیام‌ها', `${safeText(e.message)}؛ ممکن است indexes.read لازم باشد.`);
  }

  // Storage bucket.
  try {
    const bucket = await api(`/storage/buckets/${encodeURIComponent(cfg.appwriteBucketId)}`);
    const fileSecurity = bucket.fileSecurity === true;
    const largeEnough = Number(bucket.maximumFileSize || 0) >= 50_000_000;
    report(bucket?.$id === cfg.appwriteBucketId ? 'PASS' : 'FAIL', 'Storage Bucket', `Bucket ${cfg.appwriteBucketId} قابل خواندن است.`);
    report(fileSecurity ? 'PASS' : 'FAIL', 'File-level security', fileSecurity ? 'فعال است.' : 'برای فایل‌های خصوصی سفارش باید فعال باشد.');
    report(largeEnough ? 'PASS' : 'WARN', 'حداکثر حجم فایل', `${Math.round(Number(bucket.maximumFileSize || 0) / 1_000_000)} MB (هدف پروژه: حداقل 50 MB).`);
  } catch (e) {
    report('FAIL', 'Storage Bucket', `${safeText(e.message)}؛ buckets.read لازم است یا Bucket ID اشتباه است.`);
  }

  // Function definitions, active deployments, scopes and variable names. Variable VALUES are never printed.
  for (const [logicalId, expected] of Object.entries(EXPECTED_FUNCTIONS)) {
    const functionId = logicalId === 'order_chat' ? cfg.appwriteChatFunctionId : cfg.appwriteDeliveryFunctionId;
    try {
      const fn = await api(`/functions/${encodeURIComponent(functionId)}`);
      report('PASS', `Function ${logicalId}`, `شناسه ${functionId} در پروژه وجود دارد${fn.enabled === false ? ' اما غیرفعال است' : ' و فعال است'}.`);
      if (fn.enabled === false) report('FAIL', `وضعیت Function ${logicalId}`, 'Function غیرفعال است.');
      const execute = fn.execute || fn.permissions || [];
      const executeOkay = checkPermission(execute, expected.execute, cfg.appwriteOwnerUserId);
      report(executeOkay ? 'PASS' : 'FAIL', `مجوز اجرای ${logicalId}`, expected.execute === 'any' ? 'باید برای Any قابل اجرا باشد.' : `باید فقط برای شناسه مالک ${cfg.appwriteOwnerUserId} قابل اجرا باشد.`);
      const scopes = Array.isArray(fn.scopes) ? fn.scopes : [];
      const missingScopes = expected.scopes.filter(s => !scopes.includes(s));
      report(missingScopes.length ? 'FAIL' : 'PASS', `Scopeهای ${logicalId}`, missingScopes.length ? `کمبود: ${missingScopes.join(', ')}` : expected.scopes.join(', '));

      const deploymentId = fn.deploymentId || fn.activeDeploymentId || '';
      if (deploymentId) {
        try {
          const deployment = await api(`/functions/${encodeURIComponent(functionId)}/deployments/${encodeURIComponent(deploymentId)}`);
          const ready = ['ready','active'].includes(String(deployment.status || '').toLowerCase()) || deployment.status === undefined;
          report(ready ? 'PASS' : 'WARN', `Deployment فعال ${logicalId}`, `deploymentId وجود دارد؛ وضعیت: ${deployment.status || 'قابل تشخیص نبود'}.`);
        } catch (e) {
          report('WARN', `Deployment فعال ${logicalId}`, safeText(e.message));
        }
      } else {
        report('FAIL', `Deployment فعال ${logicalId}`, 'برای این Function شناسه Deployment فعال ثبت نشده است.');
      }

      try {
        const varsData = await api(`/functions/${encodeURIComponent(functionId)}/variables?queries%5B%5D=limit(100)`);
        const vars = listOf(varsData, ['variables']);
        const varNames = new Set(vars.map(v => v.key || v.name));
        const missingVars = expected.variables.filter(v => !varNames.has(v));
        report(missingVars.length ? 'FAIL' : 'PASS', `متغیرهای محیطی ${logicalId}`, missingVars.length ? `نام‌های مفقود: ${missingVars.join(', ')}` : 'نام تمام متغیرهای لازم موجود است؛ مقدارها عمداً نمایش داده نمی‌شوند.');
      } catch (e) {
        report('WARN', `متغیرهای محیطی ${logicalId}`, `${safeText(e.message)}؛ functions.read لازم است.`);
      }
    } catch (e) {
      report('FAIL', `Function ${logicalId}`, `${safeText(e.message)}؛ Function باید با همین ID ساخته شده باشد.`);
    }
  }

  await checkLiveSite(cfg);
  console.log('\nیادآوری: Appwrite Sites برای این معماری لازم نیست؛ GitHub Pages میزبان فرانت‌اند است و Appwrite بک‌اند را اجرا می‌کند.');
  console.log('این گزارش، حساب مالک و اتصال واقعی فرم‌ها را با ورود رمزدار آزمایش نمی‌کند؛ بعد از رفع موارد بالا باید یک سفارش آزمایشی ثبت شود.');
  return finish();
}

async function checkLiveSite(cfg) {
  try {
    const [home, owner, liveConfig] = await Promise.all([
      fetch(`${SITE_ORIGIN}/`, { signal: AbortSignal.timeout(15000) }),
      fetch(`${SITE_ORIGIN}/owner.html`, { signal: AbortSignal.timeout(15000) }),
      fetch(`${SITE_ORIGIN}/assets/js/config.js`, { signal: AbortSignal.timeout(15000) })
    ]);
    report(home.ok && owner.ok && liveConfig.ok ? 'PASS' : 'FAIL', 'انتشار عمومی GitHub Pages', `صفحه اصلی: ${home.status}، پنل مالک: ${owner.status}، config.js: ${liveConfig.status}.`);
    if (liveConfig.ok) {
      const liveText = await liveConfig.text();
      const liveCfg = parseConfig(liveText);
      const matches = ['appwriteProjectId','appwriteOwnerUserId','appwriteDatabaseId','appwriteBucketId','appwriteChatFunctionId','appwriteDeliveryFunctionId'].every(k => liveCfg[k] === cfg[k]);
      report(matches ? 'PASS' : 'WARN', 'تطبیق نسخه منتشرشده با ZIP فعلی', matches ? 'شناسه‌های کلیدی GitHub Pages با فایل محلی برابرند.' : 'نسخه آنلاین config.js با ZIP فعلی فرق دارد؛ تغییرات محلی هنوز منتشر نشده یا نسخه دیگری روی GitHub است.');
    }
    if (owner.ok) {
      const html = await owner.text();
      const oldHint = html.includes('حساب مالک را در Appwrite Authentication بساز') || html.includes('Create the owner account in Appwrite Authentication');
      report(oldHint ? 'WARN' : 'PASS', 'حذف متن راهنمای قدیمی پنل مالک', oldHint ? 'نسخه آنلاین هنوز متن قدیمی را دارد؛ owner.html اصلاح‌شده را به GitHub پوش کن.' : 'متن راهنمای قدیمی در owner.html آنلاین پیدا نشد.');
    }
  } catch (e) {
    report('WARN', 'بررسی آنلاین GitHub Pages', `اتصال به سایت از این رایانه ممکن نشد: ${safeText(e.message)}.`);
  }
}

function finish() {
  const passed = checks.filter(c => c.status === 'PASS').length;
  console.log('\n------------------------------------------------------------');
  console.log(`نتیجه: ${passed} موفق | ${warnings} هشدار | ${hardFailures} مورد نیازمند اصلاح`);
  console.log('هیچ‌یک از مقادیر API Key یا مقدارهای متغیرهای محیطی چاپ نشده‌اند.');
  console.log('------------------------------------------------------------\n');
  process.exitCode = hardFailures ? 2 : warnings ? 1 : 0;
}

main().catch(error => {
  console.error('\nAUDIT ERROR:', safeText(error.message));
  process.exitCode = 2;
});
