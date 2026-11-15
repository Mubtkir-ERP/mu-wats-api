# Copyright (c) 2026, Shridhar Patil and contributors
# For license information, please see license.txt

import json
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
		{"fieldname": "name", "label": _("Log ID"), "fieldtype": "Link", "options": "WhatsApp Notification Log", "width": 150},
		{"fieldname": "creation", "label": _("Timestamp"), "fieldtype": "Datetime", "width": 150},
		{"fieldname": "template", "label": _("Template"), "fieldtype": "Data", "width": 170},
		{"fieldname": "channel", "label": _("Channel"), "fieldtype": "Data", "width": 110},
		{"fieldname": "status", "label": _("Status"), "fieldtype": "Data", "width": 100},
		{"fieldname": "phone_number", "label": _("Phone Number"), "fieldtype": "Data", "width": 130},
		{"fieldname": "message_id", "label": _("Message ID"), "fieldtype": "Data", "width": 160},
		{"fieldname": "error", "label": _("Error"), "fieldtype": "Data", "width": 260},
	]


def get_data(filters):
	conditions = ["1=1"]
	values = {}
	if filters.get("from_date"):
		conditions.append("DATE(creation) >= %(from_date)s")
		values["from_date"] = filters.from_date
	if filters.get("to_date"):
		conditions.append("DATE(creation) <= %(to_date)s")
		values["to_date"] = filters.to_date

	logs = frappe.db.sql(
		f"""
		SELECT name, creation, template, meta_data
		FROM `tabWhatsApp Notification Log`
		WHERE {' AND '.join(conditions)}
		ORDER BY creation DESC
		LIMIT 500
		""",
		values,
		as_dict=True,
	)

	rows = []
	for log in logs:
		meta = log.get("meta_data") or {}
		if isinstance(meta, str):
			try:
				meta = json.loads(meta)
			except Exception:
				meta = {}
		raw_channel = meta.get("channel") or "Meta"
		if filters.get("channel") and raw_channel != filters.channel:
			continue
		is_ok = bool(meta.get("success", True)) if "success" in meta else not bool(meta.get("error"))
		status_key = "Success" if is_ok else "Failed"
		if filters.get("status") and status_key != filters.status:
			continue
		rows.append(
			{
				"name": log["name"],
				"creation": log["creation"],
				"template": log.get("template") or "",
				"channel": _("Mubtkir API") if raw_channel == "Evolution" else raw_channel,
				"status": _(status_key),
				"_ok": is_ok,
				"phone_number": meta.get("phone_number") or "",
				"message_id": meta.get("message_id") or "",
				"error": meta.get("error") or "",
			}
		)
	return rows


def get_chart(data):
	if not data:
		return None
	ok_count = sum(1 for r in data if r.get("_ok"))
	fail_count = len(data) - ok_count
	return {
		"data": {
			"labels": [_("Success"), _("Failed")],
			"datasets": [{"name": _("Notifications"), "values": [ok_count, fail_count]}],
		},
		"type": "donut",
		"colors": ["#25D366", "#e74c3c"],
	}
