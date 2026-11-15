frappe.query_reports["WhatsApp Instance Health"] = {
	filters: [
		{
			fieldname: "connection_status",
			label: __("Connection Status"),
			fieldtype: "Select",
			options: "\nConnected\nConnecting\nDisconnected",
		},
		{
			fieldname: "evolution_server",
			label: __("Mubtkir API Server"),
			fieldtype: "Link",
			options: "Evolution Server",
		},
	],
};
