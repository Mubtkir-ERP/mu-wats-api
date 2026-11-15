// Copyright (c) 2026, Shridhar Patil and contributors
// For license information, please see license.txt
//
// Renders a detailed bilingual (Arabic + English) usage guide at the BOTTOM of
// every WhatsApp doctype form. The text is centralised here so all doctypes
// stay consistent and no schema migration is required. Each entry explains what
// the screen is for, when to use it, and the key steps/fields — enough that a
// client reading it knows how to operate the screen.

frappe.provide("frappe_whatsapp");

// doctype name -> { en: [paragraphs], ar: [paragraphs] }
frappe_whatsapp.DOCTYPE_HELP = {
	"Whatsapp Instance": {
		en: [
			"This screen represents a single WhatsApp connection (one phone number) hosted on an Mubtkir API server. Each user may own one instance.",
			"How to use it: 1) Pick the Mubtkir API Server, then save — the instance name is generated automatically. 2) Click \"Create Instance\" to register it on Mubtkir API. 3) Click \"Show QR Code\" and scan it from WhatsApp on the phone (Settings → Linked Devices → Link a Device). The dialog closes automatically once connected.",
			"The coloured status dot shows the live state (green = connected, orange = connecting, red = disconnected). Use \"Check Status\" to refresh it, \"Disconnect\" to log the phone out, and \"Sync with Mubtkir API\" to reconcile with the server — if the instance was deleted on Mubtkir API, the record is kept and reset so you can re-create it.",
		],
		ar: [
			"هذه الشاشة تمثّل اتصال واتساب واحد (رقم هاتف واحد) مُستضاف على خادم Mubtkir API. لكل مستخدم نسخة واحدة فقط.",
			"طريقة الاستخدام: ١) اختر خادم Mubtkir API ثم احفظ — يُولَّد اسم النسخة تلقائياً. ٢) اضغط «Create Instance» لتسجيلها على Mubtkir API. ٣) اضغط «Show QR Code» وامسح الرمز من واتساب في الجوال (الإعدادات ← الأجهزة المرتبطة ← ربط جهاز). تُغلق النافذة تلقائياً عند نجاح الاتصال.",
			"نقطة الحالة الملوّنة توضّح الوضع المباشر (أخضر = متصل، برتقالي = يتصل، أحمر = منقطع). استخدم «Check Status» لتحديثها، و«Disconnect» لتسجيل خروج الجوال، و«Sync with Mubtkir API» لمطابقة الحالة مع الخادم — وإذا حُذفت النسخة من Mubtkir API يُحتفَظ بالسجل ويُعاد تعيينه لتتمكن من إعادة إنشائه.",
		],
	},
	"Evolution Server": {
		en: [
			"This screen defines an Mubtkir API server — the engine that actually hosts and runs your WhatsApp instances. You can add more than one server.",
			"How to use it: enter the server's Base URL (e.g. https://evo.example.com) and its global API Key, then save. These credentials are visible to System Managers only.",
			"Use \"Test Connection\" to confirm the server is reachable (the status field updates to Online/Offline). Use \"Sync Instances\" to reconcile every local instance on this server against Mubtkir API — any instance deleted on the server is reset locally so it can be re-created.",
		],
		ar: [
			"هذه الشاشة تُعرّف خادم Mubtkir API — وهو المحرّك الذي يستضيف ويشغّل نسخ الواتساب فعلياً. يمكنك إضافة أكثر من خادم.",
			"طريقة الاستخدام: أدخل الرابط الأساسي للخادم (مثال: https://evo.example.com) ومفتاح الـ API العام، ثم احفظ. بيانات الاعتماد هذه مرئية لمديري النظام فقط.",
			"استخدم «Test Connection» للتأكد من إمكانية الوصول للخادم (يتحدّث حقل الحالة إلى Online/Offline). واستخدم «Sync Instances» لمطابقة كل النسخ المحلية على هذا الخادم مع Mubtkir API — وأي نسخة حُذفت من الخادم يُعاد تعيينها محلياً لتتمكن من إعادة إنشائها.",
		],
	},
	"Evolution Phone Settings": {
		en: [
			"Central screen for linking users to their WhatsApp instance and managing phone connection settings in one place.",
			"How to use it: choose the user and the instance/phone to associate them, then save. Once linked, that user's documents (invoices, statements, notifications) are sent automatically from their own connected number.",
		],
		ar: [
			"شاشة مركزية لربط المستخدمين بنسخة الواتساب الخاصة بهم وإدارة إعدادات اتصال الهاتف في مكان واحد.",
			"طريقة الاستخدام: اختر المستخدم والنسخة/الرقم لربطهما، ثم احفظ. بعد الربط تُرسَل مستندات هذا المستخدم (الفواتير، كشوف الحساب، الإشعارات) تلقائياً من رقمه المتصل.",
		],
	},
	"WhatsApp Notification": {
		en: [
			"This screen automates WhatsApp messages so they are sent without any manual work — either when a document event happens (e.g. an invoice is submitted) or on a schedule (e.g. daily/monthly).",
			"How to use it: 1) Choose the Notification Type (DocType Event or Scheduler Event). 2) Pick the Reference Document Type and the exact event/timing. 3) Select the Channel (Meta or Mubtkir API, or leave empty to use the default in WhatsApp Settings) and the Template to send. 4) Set how the recipient's phone number is resolved (from the linked contact or a field). 5) Optionally add a Condition (simple Python) so it only sends when your rule is true.",
			"Tip: use the Condition Examples in the Help section to avoid duplicate sends and to target specific customers. Enable the notification when you are ready for it to start firing.",
		],
		ar: [
			"هذه الشاشة تُؤتمت رسائل الواتساب لتُرسَل بدون أي عمل يدوي — إمّا عند وقوع حدث على مستند (مثل ترحيل فاتورة) أو حسب جدول زمني (يومي/شهري).",
			"طريقة الاستخدام: ١) اختر نوع الإشعار (حدث مستند أو حدث مجدول). ٢) حدّد نوع المستند المرجعي والحدث/التوقيت بدقة. ٣) اختر القناة (Meta أو Mubtkir API، أو اتركه فارغاً لاستخدام الافتراضي) والقالب المراد إرساله. ٤) اضبط طريقة الحصول على رقم جوال المستلم (من جهة الاتصال المرتبطة أو من حقل). ٥) اختيارياً أضف شرطاً (Python بسيط) ليُرسَل فقط عند تحقّق قاعدتك.",
			"نصيحة: استعن بأمثلة الشروط في قسم المساعدة لتجنّب الإرسال المكرر ولاستهداف عملاء محددين. فعّل الإشعار عندما تكون جاهزاً لبدء إطلاقه.",
		],
	},
	"WhatsApp Templates": {
		en: [
			"This screen holds the message templates approved for WhatsApp. A template is the reusable layout (header, body text, footer and buttons) used by notifications and manual sends.",
			"How to use it: write the Template Label, choose the Category and Language, and compose the Header/Body/Footer. Use placeholders and list the matching Field names so values are pulled from the document at send time.",
			"Tip: keep the field order identical to the template's parameters. Templates usually need approval before they can be used for outgoing messages.",
		],
		ar: [
			"هذه الشاشة تحتوي قوالب الرسائل المعتمدة للواتساب. القالب هو التصميم القابل لإعادة الاستخدام (الترويسة، النص، التذييل، والأزرار) الذي تستخدمه الإشعارات والإرسال اليدوي.",
			"طريقة الاستخدام: اكتب اسم القالب، واختر الفئة واللغة، وصمّم الترويسة/النص/التذييل. استخدم المتغيّرات وأدرِج أسماء الحقول المطابقة ليتم سحب القيم من المستند وقت الإرسال.",
			"نصيحة: حافظ على ترتيب الحقول مطابقاً لمتغيّرات القالب تماماً. عادةً تحتاج القوالب إلى اعتماد قبل استخدامها للرسائل الصادرة.",
		],
	},
	"WhatsApp Message": {
		en: [
			"This screen is the log of every individual WhatsApp message sent or received, together with its delivery status (Sent, Delivered, Read, Failed, Received).",
			"How to use it: records are created automatically — you normally open one to review its content, status, timestamps and the reference document it relates to. Use it to audit deliveries and investigate any failures.",
		],
		ar: [
			"هذه الشاشة هي سجل كل رسالة واتساب مُرسَلة أو مُستقبَلة، مع حالة تسليمها (مُرسَلة، مُوصّلة، مقروءة، فاشلة، واردة).",
			"طريقة الاستخدام: تُنشأ السجلات تلقائياً — وعادةً تفتح السجل لمراجعة محتواه وحالته وأوقاته والمستند المرجعي المرتبط به. استخدمها لمراجعة عمليات التسليم وتشخيص أي إخفاقات.",
		],
	},
	"Bulk WhatsApp Message": {
		en: [
			"This screen sends bulk WhatsApp campaigns to multiple recipients at once — for marketing, announcements, customer follow-ups or reminders, equipped with anti-ban protection and gradual ramp-up.",
			"Basic & Recipient Fields: • Title: Campaign name. • Channel: Choose Meta or Mubtkir API (leave empty to use the Default Channel from WhatsApp Settings). • Send From Instance: The connected WhatsApp number used to send (leave empty to use the current user's instance). • Recipient Type: Choose «Individual» to add rows manually in Recipients (each row has Mobile Number, Name, Recipient Data JSON, and optional per-row Template), or «Recipient List» to target a saved list. • Recipient Count: Total recipients queued.",
			"Message & Template Fields: • Use Template: Enable to send an approved template instead of free text. • Template Mode: «Single Template» (one template for all), «Rotate Multiple Templates» (cycles through the Rotating Templates table to avoid identical message fingerprints), or «Per Recipient» (uses the Template column on each recipient row). • Variable Type & Template Variables: «Common» applies one JSON object to all recipients; «Unique» reads per-row Recipient Data JSON. • Message Content: Plain text when Use Template is off — supports {name}, {mobile}, and Spintax {Hi|Hello|Welcome}.",
			"Delay & Anti-Ban Fields: • Min / Max Delay (Seconds): Random pause between consecutive messages (e.g. 30 to 150 sec) to mimic human sending. • Enable Batch Sending (Anti-Ban): Splits the campaign into limited batches. • Batch Size (Messages): Messages per batch before pausing (e.g. 20). • Wait Between Batches (Hours): Pause duration in hours between batches (e.g. 24 or 48 hours). • Enable Gradual Ramp-up: Automatically increases batch size after every «Increase Every (Batches)» by «Increase Batch Size By» up to «Max Batch Size Ceiling» (e.g. 50/day). • Progress Fields (Completed Batches, Sent in Current Batch, Next Batch At): Track live progress; use «Send Next Batch Now» to resume immediately or let the scheduler resume automatically.",
			"Media, Schedule & Diagnostics: • Attach Image / Media: Optional image (PNG, JPG, WEBP), PDF, video or audio. Over Mubtkir API, images are sent directly with your message text or template body as the caption. • Scheduled Time: Leave empty to queue immediately on Submit, or pick a future date/time. • Send Log / Sent Count / Status: Shows per-recipient API responses and overall campaign status. Always click «Preview Messages» before submitting.",
		],
		ar: [
			"هذه الشاشة تُرسل حملات رسائل واتساب جماعية إلى عدة مستلمين دفعة واحدة — للتسويق أو الإعلانات أو التذكيرات، مع نظام متقدم للحماية من الحظر والتدرّج في حجم الإرسال.",
			"الحقول الأساسية والمستلمون: • العنوان (Title): اسم الحملة. • القناة (Channel): اختر Meta أو Mubtkir API (أو اتركه فارغاً لاستخدام القناة الافتراضية في الإعدادات). • الإرسال من النسخة (Send From Instance): رقم الواتساب المتصل المستخدم للإرسال (اتركه فارغاً لاستخدام نسخة المستخدم الحالي). • نوع المستلم (Recipient Type): اختر «فردي» لإضافة الأرقام يدوياً في جدول المستلمين (رقم الجوال، الاسم، بيانات المستلم JSON، وقالب خاص بالصف اختيارياً)، أو «قائمة مستلمين» لاختيار قائمة محفوظة. • عدد المستلمين: إجمالي الأرقام.",
			"الرسالة والقوالب: • استخدام قالب (Use Template): فعّله لإرسال قالب معتمد بدلاً من النص الحر. • نمط القالب (Template Mode): «قالب موحد» للجميع، أو «تدوير عدة قوالب» للتبديل تلقائياً بين جدول «القوالب المتناوبة» لتجنب تكرار بصمة الرسالة، أو «قالب لكل مستلم» لقراءة القالب من كل صف. • نوع المتغيرات ومتغيرات القالب: «مشترك» يطبّق نفس القيم للجميع، و«فريد» يقرأ بيانات كل مستلم من صفه. • محتوى الرسالة: نص عادي عند إيقاف القالب ويدعم {name} و{mobile} والنصوص التبادلية {مرحباً|أهلاً|السلام عليكم}.",
			"التأخير والحماية من الحظر: • أقل / أقصى تأخير (بالثواني): مهلة عشوائية بين كل رسالة وأخرى (مثلاً 30 إلى 150 ثانية). • تفعيل الإرسال على دفعات (حماية من الحظر): يقسّم الحملة إلى دفعات محدودة. • حجم الدفعة (عدد الرسائل): عدد الرسائل قبل التوقف (مثلاً 20). • مدة الانتظار بين الدفعات (بالساعات): ساعات التوقف بين كل دفعة والتي تليها (مثلاً 24 أو 48 ساعة). • تفعيل التدرّج التدريجي: يزيد حجم الدفعة تلقائياً بمقدار «زيادة حجم الدفعة بمقدار» كل «الزيادة كل (عدد دفعات)» حتى «الحد الأقصى لحجم الدفعة» (مثلاً 50 رسالة). • حقول التقدم (الدفعات المكتملة، المرسل في الدفعة الحالية، موعد الدفعة القادمة): تتابع الحالة تلقائياً عبر المجدول أو بزر «إرسال الدفعة التالية الآن».",
			"المرفقات والجدولة والتشخيص: • إرفاق صورة / ملف وسائط: صورة (PNG, JPG, WEBP) أو PDF أو فيديو أو صوت؛ وعند الإرسال عبر Mubtkir API تُرسل الصورة مباشرة مع نص الرسالة كشرح توضيحي. • الوقت المجدول: اتركه فارغاً للإرسال فور الترحيل أو حدد وقتاً مستقبلياً. • سجل الإرسال / عدد المرسل / الحالة: يعرض ردود الـ API لكل رقم وحالة الحملة. استخدم «معاينة الرسائل» دائماً قبل الترحيل.",
		],
	},
	"WhatsApp Contact Puller": {
		en: [
			"This screen extracts contacts and chat conversations directly from your connected WhatsApp instance, segments them by engagement tier (A/B/C), and exports them into recipient lists or Excel.",
			"How to use it: 1) Select the Source Instance and Source Type (Chats or Contacts). 2) Configure history depth and filters (e.g. active within days, minimum inbound messages, keywords). 3) Click «Pull Numbers». 4) Review the quality score and select numbers to save into a Target Recipient List or export to Excel.",
		],
		ar: [
			"هذه الشاشة تسحب جهات الاتصال ومحادثات الدردشة مباشرة من نسخة واتساب المتصلة، وتصنفها حسب درجة التفاعل إلى فئات (A/B/C)، وتتيح حفظها في قوائم مستلمين أو تصديرها إلى Excel.",
			"طريقة الاستخدام: ١) حدد النسخة المصدر ونوع المصدر (المحادثات أو جهات الاتصال). ٢) اضبط عمق السجل وفلاتر التصفية (مثل التفاعل خلال أيام محددة، الحد الأدنى للرسائل الواردة، الكلمات المفتاحية). ٣) اضغط «سحب الأرقام». ٤) راجع مؤشر جودة القائمة وحدد الأرقام لحفظها في «قائمة المستلمين المستهدفة» أو تصديرها لملف إكسل.",
		],
	},
	"WhatsApp Recipient List": {
		en: [
			"This screen builds a reusable list of recipients that bulk campaigns can target, so you don't re-enter numbers each time.",
			"How to use it: give the list a name, then add recipients manually or import them from a DocType (e.g. Customers) by choosing the mobile-number field and optional name field, with filters. Use \"Validate Recipients\" to check the numbers before sending.",
		],
		ar: [
			"هذه الشاشة تبني قائمة مستلمين قابلة لإعادة الاستخدام تستهدفها الحملات الجماعية، حتى لا تُعيد إدخال الأرقام في كل مرة.",
			"طريقة الاستخدام: أعطِ القائمة اسماً، ثم أضِف المستلمين يدوياً أو استوردهم من مستند (مثل العملاء) باختيار حقل رقم الجوال وحقل الاسم الاختياري مع المرشّحات. استخدم «Validate Recipients» للتحقق من الأرقام قبل الإرسال.",
		],
	},
	"WhatsApp Settings": {
		en: [
			"This is the central configuration for the whole WhatsApp app; the settings apply account-wide.",
			"How to use it: set the default Mubtkir API server used when creating new instances, the default Print Format per document type (for attachments), the maximum attachment size, and how many days message history is kept before cleanup. Adjust these once to match your policy.",
		],
		ar: [
			"هذه هي الإعدادات المركزية لتطبيق الواتساب بالكامل؛ وتنطبق على الحساب كله.",
			"طريقة الاستخدام: اضبط خادم Mubtkir API الافتراضي المستخدم عند إنشاء نسخ جديدة، ونموذج الطباعة الافتراضي لكل نوع مستند (للمرفقات)، وأقصى حجم للمرفق، وعدد الأيام للاحتفاظ بسجل الرسائل قبل التنظيف. اضبطها مرة واحدة لتطابق سياستك.",
		],
	},
	"WhatsApp Scheduled Report": {
		en: [
			"This screen sends an ERPNext report automatically on a schedule (daily/weekly/monthly) as a WhatsApp file.",
			"How to use it: 1) Pick the Report and the Format (PDF, Excel or CSV). 2) Optionally add report Filters as JSON. 3) Choose the recipient by Party Type + Party (their mobile is taken from the linked contact) or enter a mobile override. 4) Set the schedule and Send-From instance. Use \"Send Now\" to test immediately.",
		],
		ar: [
			"هذه الشاشة تُرسل تقرير ERPNext تلقائياً حسب جدول (يومي/أسبوعي/شهري) كملف واتساب.",
			"طريقة الاستخدام: ١) اختر التقرير والصيغة (PDF أو Excel أو CSV). ٢) اختيارياً أضف فلاتر التقرير بصيغة JSON. ٣) حدّد المستلم بنوع الطرف + الطرف المعني (يُؤخذ جواله من جهة الاتصال) أو أدخل رقم تجاوز. ٤) اضبط الجدولة والنسخة المُرسِلة. استخدم «إرسال الآن» للتجربة الفورية.",
		],
	},
	"WhatsApp Reminder Log": {
		en: [
			"This screen tracks the state of recurring reminders (from WhatsApp Notification's 'Repeat Until Condition Clears'). One row per document being reminded.",
			"Records are created and updated automatically: it shows the last reminder date, how many were sent, whether the condition cleared (e.g. the invoice was paid) and whether a thank-you was sent. You normally only view it to audit why a reminder did or didn't repeat.",
		],
		ar: [
			"هذه الشاشة تتتبّع حالة التذكيرات المتكررة (من خيار «التكرار حتى يتحقق الشرط» في إشعار واتساب). صف واحد لكل مستند يُذكَّر به.",
			"تُنشأ السجلات وتُحدَّث تلقائياً: تعرض تاريخ آخر تذكير، وعددها، وهل تحقّق الشرط (مثل سداد الفاتورة)، وهل أُرسلت رسالة الشكر. عادةً تفتحها فقط لمراجعة سبب تكرار التذكير أو توقّفه.",
		],
	},
	"WhatsApp Notification Log": {
		en: [
			"This screen is the history of automated notifications that were triggered — what was sent, to whom, and the result.",
			"How to use it: records are created automatically each time a WhatsApp Notification fires. Open an entry to audit a specific run or to troubleshoot why a notification did or did not send.",
		],
		ar: [
			"هذه الشاشة هي سجل الإشعارات التلقائية التي تم إطلاقها — ماذا أُرسِل، ولمن، والنتيجة.",
			"طريقة الاستخدام: تُنشأ السجلات تلقائياً في كل مرة يُطلَق فيها إشعار واتساب. افتح سجلاً لمراجعة عملية معيّنة أو لتشخيص سبب إرسال أو عدم إرسال إشعار.",
		],
	},
};

frappe_whatsapp.render_doctype_help = function (frm) {
	const help = frappe_whatsapp.DOCTYPE_HELP[frm.doctype];
	if (!help) {
		return;
	}

	const $body =
		(frm.layout && frm.layout.wrapper && $(frm.layout.wrapper)) ||
		(frm.$wrapper && frm.$wrapper.find(".form-layout")) ||
		$(frm.wrapper).find(".form-layout");
	if (!$body || !$body.length) {
		return;
	}

	// Re-render cleanly on every refresh (avoid stacking duplicates).
	$body.find(".wa-doctype-help").remove();

	const to_html = (paras) =>
		paras.map((p) => `<p style="margin:0 0 10px 0;">${frappe.utils.escape_html(p)}</p>`).join("");

	const ar_html = to_html(help.ar);
	const en_html = to_html(help.en);

	const $card = $(`
		<div class="wa-doctype-help" style="
			margin: 24px 0 8px 0;
			padding: 18px 20px;
			border: 1px solid var(--border-color, #e0e0e0);
			border-left: 4px solid #25D366;
			border-radius: 10px;
			background: var(--fg-color, #fafafa);">
			<div style="display:flex; align-items:center; gap:8px; margin-bottom:12px;">
				<i class="fa fa-info-circle" style="color:#25D366;"></i>
				<span style="font-weight:600; font-size:1.05em;">${__("How to use this screen")}</span>
			</div>
			<div dir="rtl" style="text-align:right; line-height:1.9; margin-bottom:14px;">${ar_html}</div>
			<hr style="border:none; border-top:1px dashed var(--border-color, #ddd); margin:14px 0;">
			<div dir="ltr" style="text-align:left; color:var(--text-muted, #6c7680); line-height:1.7;">${en_html}</div>
		</div>
	`);

	$body.append($card);
};

// Register a refresh handler once per doctype at load time (not on every route
// change) so handlers never stack.
Object.keys(frappe_whatsapp.DOCTYPE_HELP).forEach(function (doctype) {
	frappe.ui.form.on(doctype, {
		refresh: function (frm) {
			frappe_whatsapp.render_doctype_help(frm);
		},
	});
});
