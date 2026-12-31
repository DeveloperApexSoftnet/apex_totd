import csv
from importlib.resources import files

import frappe


def execute():
    """Add missing 2027 thoughts without changing site-specific entries."""
    existing = {
        str(day)
        for day in frappe.get_all(
            "Daily Thought",
            filters={"thought_date": ["between", ["2027-01-01", "2027-12-31"]]},
            pluck="thought_date",
        )
    }
    data = files("apex_totd").joinpath("daily_thoughts_2027.csv")
    with data.open(encoding="utf-8", newline="") as stream:
        for row in csv.DictReader(stream):
            if row["Date"] in existing:
                continue
            frappe.get_doc(
                {
                    "doctype": "Daily Thought",
                    "thought_date": row["Date"],
                    "thought": row["Thought"],
                    "author": row["Author"],
                    "enabled": int(row["Enabled"]),
                }
            ).insert(ignore_permissions=True)
