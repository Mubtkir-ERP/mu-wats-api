frappe.query_reports["WhatsApp Inbound Engagement"] = {
	filters: [
		{
			fieldname: "from_date",
			label: __("From Date"),
			fieldtype: "Date",
			default: frappe.datetime.add_days(frappe.datetime.get_today(), -30),
		},
		{
			fieldname: "to_date",
			label: __("To Date"),
			fieldtype: "Date",
			default: frappe.datetime.get_today(),
		},
		{
			fieldname: "channel",
			label: __("Channel"),
			fieldtype: "Select",
			options: "\nMeta\nEvolution",
		},
		{
			fieldname: "send_from_instance",
			label: __("Instance"),
			fieldtype: "Link",
			options: "Whatsapp Instance",
		},
	],
};
