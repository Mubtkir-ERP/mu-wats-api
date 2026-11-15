# Copyright (c) 2026, Shridhar Patil and contributors
# For license information, please see license.txt

import frappe
from frappe import _
from frappe.utils import strip_html


def execute(filters=None):
	filters = frappe._dict(filters or {})
	return get_columns(), get_data(filters)


def get_columns():
	return [
		{"fieldname": "sender", "label": _("From Number"), "fieldtype": "Data", "width": 140},
		{"fieldname": "profile_name", "label": _("Profile Name"), "fieldtype": "Data", "width": 160},
		{"fieldname": "channel", "label": _("Channel"), "fieldtype": "Data", "width": 110},
		{"fieldname": "send_from_instance", "label": _("Instance"), "fieldtype": "Link", "options": "Whatsapp Instance", "width": 150},
		{"fieldname": "inbound_count", "label": _("Inbound Messages"), "fieldtype": "Int", "width": 130},
		{"fieldname": "last_message_at", "label": _("Last Message At"), "fieldtype": "Datetime", "width": 150},
		{"fieldname": "last_message", "label": _("Last Message Preview"), "fieldtype": "Data", "width": 300},
	]


def get_data(filters):
	has_channel = frappe.db.has_column("WhatsApp Message", "channel")
	has_instance = frappe.db.has_column("WhatsApp Message", "send_from_instance")

	conditions = ["type = 'Incoming'"]
	values = {}
	if filters.get("from_date"):
		conditions.append("DATE(creation) >= %(from_date)s")
		values["from_date"] = filters.from_date
	if filters.get("to_date"):
		conditions.append("DATE(creation) <= %(to_date)s")
		values["to_date"] = filters.to_date
	if has_channel and filters.get("channel"):
		conditions.append("IFNULL(channel, 'Meta') = %(channel)s")
		values["channel"] = filters.channel
	if has_instance and filters.get("send_from_instance"):
		conditions.append("send_from_instance = %(send_from_instance)s")
		values["send_from_instance"] = filters.send_from_instance

	channel_expr = "IFNULL(channel, 'Meta')" if has_channel else "'Meta'"
	instance_expr = "IFNULL(send_from_instance, '')" if has_instance else "''"

	rows = frappe.db.sql(
		f"""
		SELECT
			`from` AS sender,
			MAX(IFNULL(profile_name, '')) AS profile_name,
			{channel_expr} AS channel,
			{instance_expr} AS send_from_instance,
			COUNT(*) AS inbound_count,
			MAX(creation) AS last_message_at,
			SUBSTRING_INDEX(GROUP_CONCAT(IFNULL(message, '') ORDER BY creation DESC SEPARATOR '|||'), '|||', 1) AS last_message
		FROM `tabWhatsApp Message`
		WHERE {' AND '.join(conditions)}
		GROUP BY `from`, {channel_expr}, {instance_expr}
		ORDER BY last_message_at DESC
		LIMIT 500
		""",
		values,
		as_dict=True,
	)

	for row in rows:
		row["channel"] = _("Mubtkir API") if row.get("channel") == "Evolution" else (row.get("channel") or "Meta")
		preview = strip_html(row.get("last_message") or "").strip()
		row["last_message"] = (preview[:120] + "...") if len(preview) > 120 else preview
	return rows
