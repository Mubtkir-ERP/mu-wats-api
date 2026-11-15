# Copyright (c) 2026, Shridhar Patil and contributors
# For license information, please see license.txt

import frappe
from frappe import _


def execute(filters=None):
	filters = frappe._dict(filters or {})
	columns = get_columns()
	data = get_data(filters)
	chart = get_chart(data)
	return columns, data, None, chart


def get_columns():
	return [
		{"fieldname": "msg_date", "label": _("Date"), "fieldtype": "Date", "width": 110},
		{"fieldname": "channel", "label": _("Channel"), "fieldtype": "Data", "width": 110},
		{"fieldname": "send_from_instance", "label": _("Send From Instance"), "fieldtype": "Link", "options": "Whatsapp Instance", "width": 160},
		{"fieldname": "total", "label": _("Total"), "fieldtype": "Int", "width": 90},
		{"fieldname": "sent_count", "label": _("Sent / Queued"), "fieldtype": "Int", "width": 110},
		{"fieldname": "delivered_count", "label": _("Delivered"), "fieldtype": "Int", "width": 100},
		{"fieldname": "read_count", "label": _("Read"), "fieldtype": "Int", "width": 90},
		{"fieldname": "failed_count", "label": _("Failed"), "fieldtype": "Int", "width": 90},
		{"fieldname": "received_count", "label": _("Received"), "fieldtype": "Int", "width": 95},
		{"fieldname": "delivery_rate", "label": _("Success Rate (%)"), "fieldtype": "Percent", "width": 120},
	]


def get_data(filters):
	has_channel = frappe.db.has_column("WhatsApp Message", "channel")
	has_instance = frappe.db.has_column("WhatsApp Message", "send_from_instance")

	conditions = ["1=1"]
	values = {}
	if filters.get("from_date"):
		conditions.append("DATE(creation) >= %(from_date)s")
		values["from_date"] = filters.from_date
	if filters.get("to_date"):
		conditions.append("DATE(creation) <= %(to_date)s")
		values["to_date"] = filters.to_date
	if filters.get("type"):
		conditions.append("type = %(type)s")
		values["type"] = filters.type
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
			DATE(creation) AS msg_date,
			{channel_expr} AS channel,
			{instance_expr} AS send_from_instance,
			COUNT(*) AS total,
			SUM(CASE WHEN status IN ('Sent', 'Queued', 'Success', 'Accepted') THEN 1 ELSE 0 END) AS sent_count,
			SUM(CASE WHEN status = 'Delivered' THEN 1 ELSE 0 END) AS delivered_count,
			SUM(CASE WHEN status = 'Read' THEN 1 ELSE 0 END) AS read_count,
			SUM(CASE WHEN status = 'Failed' THEN 1 ELSE 0 END) AS failed_count,
			SUM(CASE WHEN type = 'Incoming' THEN 1 ELSE 0 END) AS received_count
		FROM `tabWhatsApp Message`
		WHERE {' AND '.join(conditions)}
		GROUP BY DATE(creation), {channel_expr}, {instance_expr}
		ORDER BY msg_date DESC, total DESC
		""",
		values,
		as_dict=True,
	)

	for row in rows:
		row["channel"] = _("Mubtkir API") if row.get("channel") == "Evolution" else (row.get("channel") or "Meta")
		outbound = (row.get("total") or 0) - (row.get("received_count") or 0)
		succeeded = outbound - (row.get("failed_count") or 0)
		row["delivery_rate"] = round((succeeded / outbound) * 100, 1) if outbound > 0 else 0.0
	return rows


def get_chart(data):
	if not data:
		return None
	by_date = {}
	for row in reversed(data):
		d = str(row["msg_date"])
		bucket = by_date.setdefault(d, {"ok": 0, "failed": 0})
		bucket["ok"] += (row.get("sent_count") or 0) + (row.get("delivered_count") or 0) + (row.get("read_count") or 0)
		bucket["failed"] += row.get("failed_count") or 0

	labels = list(by_date.keys())[-14:]
	return {
		"data": {
			"labels": labels,
			"datasets": [
				{"name": _("Delivered / Sent"), "values": [by_date[l]["ok"] for l in labels]},
				{"name": _("Failed"), "values": [by_date[l]["failed"] for l in labels]},
			],
		},
		"type": "bar",
		"colors": ["#25D366", "#e74c3c"],
	}
