/**
 * سكربت جوجل اليومي — يبعت أرقام «إعلانات جوجل» لموقع Maintenance Guide.
 *
 * التركيب: حساب جوجل → الأدوات → الإجراءات المجمّعة → النصوص البرمجية → سكربت جديد،
 * ثم جدولة يومية الساعة ١٢:٣٠ ص (بعد ما البزنس يقفل ١٢).
 *
 * قراءة فقط: السكربت لا يعدّل أي حملة أو ميزانية أو مزايدة أو إعداد دفع.
 * بيقرأ: نقرات/ظهور/تكلفة كل مجموعة إعلانية لكل ساعة، وإجراءات التحويل، وحالة الحملات.
 * وبيبعتهم JSON إلى /api/ads-ingest بالمفتاح السري.
 *
 * قبل التشغيل: غيّر TOKEN لمفتاح الخادم (نفس ads_ingest_secret في قاعدة البيانات).
 */

var ENDPOINT = 'https://www.maintenanceguide.life/api/ads-ingest';
var TOKEN = 'PUT_TOKEN_HERE';
var ACCOUNT_ID = '702-619-8256';
var DAYS_BACK = 7;

// اسم المجموعة الإعلانية → فئة. أي اسم مش مطابق بيتحسب "other" ومش بيتوزّع.
var CATEGORY_RULES = [
  { category: 'washer', pattern: /غسال/ },
  { category: 'fridge', pattern: /تلاج|ثلاج/ },
  { category: 'heater', pattern: /سخان/ },
  { category: 'stove', pattern: /بوتاجاز|بوتجاز/ }
];

function categoryOf(adGroupName) {
  var name = String(adGroupName || '');
  for (var i = 0; i < CATEGORY_RULES.length; i++) {
    if (CATEGORY_RULES[i].pattern.test(name)) return CATEGORY_RULES[i].category;
  }
  return 'other';
}

function daysBack(n) {
  var out = [];
  for (var i = 0; i < n; i++) {
    var d = new Date();
    d.setDate(d.getDate() - i);
    out.push(Utilities.formatDate(d, AdsApp.currentAccount().getTimeZone(), 'yyyy-MM-dd'));
  }
  return out;
}

function main() {
  var wanted = daysBack(DAYS_BACK);
  var byDay = {};

  function bucket(day) {
    if (!byDay[day]) byDay[day] = { day: day, hours: [], conversions: [], notes: [] };
    return byDay[day];
  }

  // ١) النقرات بالساعة لكل مجموعة إعلانية
  var hourReport = AdsApp.report(
    'SELECT ad_group.name, metrics.clicks, metrics.impressions, metrics.cost_micros, segments.hour, segments.date ' +
    'FROM ad_group ' +
    'WHERE segments.date DURING LAST_' + DAYS_BACK + '_DAYS'
  );
  var hourRows = hourReport.rows();
  while (hourRows.hasNext()) {
    var row = hourRows.next();
    var day = row['segments.date'];
    if (wanted.indexOf(day) < 0) continue;
    var hour = parseInt(row['segments.hour'], 10);
    if (isNaN(hour) || hour < 8 || hour > 23) continue; // نافذة البزنس ٨ص → ١٢م
    var entry = bucket(day);
    entry.hours.push({
      hour: hour,
      category: categoryOf(row['ad_group.name']),
      clicks: parseInt(row['metrics.clicks'], 10) || 0,
      impressions: parseInt(row['metrics.impressions'], 10) || 0,
      cost: Math.round((parseFloat(row['metrics.cost_micros']) || 0) / 10000) / 100
    });
  }

  // ٢) إجراءات التحويل (نقرات الاتصال / واتساب / المكالمات ...)
  var convReport = AdsApp.report(
    'SELECT segments.conversion_action_name, metrics.conversions, segments.date ' +
    'FROM campaign ' +
    'WHERE segments.date DURING LAST_' + DAYS_BACK + '_DAYS'
  );
  var convRows = convReport.rows();
  while (convRows.hasNext()) {
    var conv = convRows.next();
    var convDay = conv['segments.date'];
    if (wanted.indexOf(convDay) < 0) continue;
    var name = conv['segments.conversion_action_name'];
    if (!name) continue;
    bucket(convDay).conversions.push({
      action_name: name,
      conversions: Math.round((parseFloat(conv['metrics.conversions']) || 0) * 100) / 100
    });
  }

  // ٣) ملاحظات الحساب: حملات مقيّدة أو متوقفة
  var campaignReport = AdsApp.report(
    'SELECT campaign.name, campaign.status, campaign.serving_status FROM campaign WHERE campaign.status != "REMOVED"'
  );
  var campaignRows = campaignReport.rows();
  var accountNotes = [];
  while (campaignRows.hasNext()) {
    var campaign = campaignRows.next();
    var serving = String(campaign['campaign.serving_status'] || '');
    if (serving === 'BUDGET_EXHAUSTED') accountNotes.push('ميزانية "' + campaign['campaign.name'] + '" خلصت قبل آخر اليوم');
    if (serving === 'LIMITED') accountNotes.push('حملة "' + campaign['campaign.name'] + '" مؤهلة بشكل محدود');
    if (String(campaign['campaign.status']) === 'PAUSED') accountNotes.push('حملة "' + campaign['campaign.name'] + '" متوقفة');
  }

  var days = Object.keys(byDay).sort().map(function (day) {
    var entry = byDay[day];
    entry.notes = accountNotes.slice(0, 6);
    return entry;
  });

  if (!days.length) {
    Logger.log('مفيش بيانات للفترة المطلوبة');
    return;
  }

  var response = UrlFetchApp.fetch(ENDPOINT, {
    method: 'post',
    contentType: 'application/json',
    headers: { 'x-ads-token': TOKEN },
    payload: JSON.stringify({ account_id: ACCOUNT_ID, source: 'google_script', days: days }),
    muteHttpExceptions: true
  });

  Logger.log('ads-ingest: ' + response.getResponseCode() + ' ' + response.getContentText());
}
