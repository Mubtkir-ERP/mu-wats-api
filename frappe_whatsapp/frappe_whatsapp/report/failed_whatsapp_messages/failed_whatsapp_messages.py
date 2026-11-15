# Copyright (c) 2026, Shridhar Patil and contributors
# For license information, please see license.txt

import frappe
from frappe import _


def execute(filters=None):
	filters = frappe._dict(filters or {})
	return get_columns(), get_data(filters)


def get_columns():
	return [
		{"fieldname": "name", "label": _("Message"), "fieldtype": "Link", "options": "WhatsApp Message", "width": 160},
		{"fieldname": "creation", "label": _("Timestamp"), "fieldtype": "Datetime", "width": 150},
		{"fieldname": "channel", "label": _("Channel"), "fieldtype": "Data", "width": 110},
		{"fieldname": "send_from_instance", "label": _("Send From Instance"), "fieldtype": "Link", "options": "Whatsapp Instance", "width": 150},
		{"fieldname": "to", "label": _("To"), "fieldtype": "Data", "width": 130},
		{"fieldname": "template", "label": _("Template"), "fieldtype": "Link", "options": "WhatsApp Templates", "width": 150},
		{"fieldname": "failure_reason", "label": _("Failure Reason"), "fieldtype": "Data", "width": 300},
		{"fieldname": "reference_doctype", "label": _("Reference DocType"), "fieldtype": "Link", "options": "DocType", "width": 140},
		{"fieldname": "reference_name", "label": _("Reference Name"), "fieldtype": "Dynamic Link", "options": "reference_doctype", "width": 150},
	]


def get_data(filters):
	has_channel = frappe.db.has_column("WhatsApp Message", "channel")
	has_instance = frappe.db.has_column("WhatsApp Message", "send_from_instance")
	has_reason = frappe.db.has_column("WhatsApp Message", "failure_reason")

	conditions = ["status = 'Failed'"]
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
	if filters.get("reference_doctype"):
		conditions.append("reference_doctype = %(reference_doctype)s")
		values["reference_doctype"] = filters.reference_doctype

	channel_expr = "IFNULL(channel, 'Meta')" if has_channel else "'Meta'"
	instance_expr = "send_from_instance" if has_instance else "''"
	reason_expr = "failure_reason" if has_reason else "''"

	rows = frappe.db.sql(
		f"""
		SELECT
			name,
			creation,
			{channel_expr} AS channel,
			{instance_expr} AS send_from_instance,
			`to`,
			template,
			{reason_expr} AS failure_reason,
			reference_doctype,
			reference_name
		FROM `tabWhatsApp Message`
		WHERE {' AND '.join(conditions)}
		ORDER BY creation DESC
		LIMIT 500
		""",
		values,
		as_dict=True,
	)
	for row in rows:
		row["channel"] = _("Mubtkir API") if row.get("channel") == "Evolution" else (row.get("channel") or "Meta")
	return rows
