# Copyright (c) 2026, Shridhar Patil and contributors
# For license information, please see license.txt

import frappe
from frappe import _
from frappe.utils import add_days, nowdate


def execute(filters=None):
	filters = frappe._dict(filters or {})
	return get_columns(), get_data(filters)


def get_columns():
	return [
		{"fieldname": "name", "label": _("Instance"), "fieldtype": "Link", "options": "Whatsapp Instance", "width": 160},
		{"fieldname": "phone_number", "label": _("Phone Number"), "fieldtype": "Data", "width": 130},
		{"fieldname": "linked_user", "label": _("Linked User"), "fieldtype": "Link", "options": "User", "width": 160},
		{"fieldname": "evolution_server", "label": _("Mubtkir API Server"), "fieldtype": "Link", "options": "Evolution Server", "width": 150},
		{"fieldname": "connection_status", "label": _("Connection Status"), "fieldtype": "Data", "width": 130},
		{"fieldname": "connected_since", "label": _("Connected Since"), "fieldtype": "Datetime", "width": 150},
		{"fieldname": "sent_30d", "label": _("Sent (30d)"), "fieldtype": "Int", "width": 100},
		{"fieldname": "failed_30d", "label": _("Failed (30d)"), "fieldtype": "Int", "width": 105},
		{"fieldname": "success_rate", "label": _("Success Rate (%)"), "fieldtype": "Percent", "width": 120},
	]


def get_data(filters):
	inst_filters = {}
	if filters.get("connection_status"):
		inst_filters["connection_status"] = filters.connection_status
	if filters.get("evolution_server"):
		inst_filters["evolution_server"] = filters.evolution_server

	instances = frappe.get_all(
		"Whatsapp Instance",
		filters=inst_filters,
		fields=["name", "phone_number", "linked_user", "evolution_server", "connection_status", "connected_since"],
		order_by="modified desc",
	)

	stats_map = {}
	if frappe.db.has_column("WhatsApp Message", "send_from_instance"):
		since = add_days(nowdate(), -30)
		stat_rows = frappe.db.sql(
			"""
			SELECT
				send_from_instance,
				SUM(CASE WHEN type = 'Outgoing' AND status != 'Failed' THEN 1 ELSE 0 END) AS sent_30d,
				SUM(CASE WHEN type = 'Outgoing' AND status = 'Failed' THEN 1 ELSE 0 END) AS failed_30d
			FROM `tabWhatsApp Message`
			WHERE IFNULL(send_from_instance, '') != '' AND DATE(creation) >= %s
			GROUP BY send_from_instance
			""",
			(since,),
			as_dict=True,
		)
		stats_map = {r["send_from_instance"]: r for r in stat_rows}

	for row in instances:
		st = stats_map.get(row["name"], {})
		sent = int(st.get("sent_30d") or 0)
		failed = int(st.get("failed_30d") or 0)
		total = sent + failed
		row["sent_30d"] = sent
		row["failed_30d"] = failed
		row["success_rate"] = round((sent / total) * 100, 1) if total > 0 else 0.0
	return instances
