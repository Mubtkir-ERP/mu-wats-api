frappe.query_reports["WhatsApp Delivery Summary"] = {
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
			fieldname: "type",
			label: __("Type"),
			fieldtype: "Select",
			options: "\nOutgoing\nIncoming",
		},
		{
			fieldname: "send_from_instance",
			label: __("Send From Instance"),
			fieldtype: "Link",
			options: "Whatsapp Instance",
		},
	],
};
