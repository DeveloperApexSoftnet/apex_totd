import frappe
from frappe.utils import today

# How long after logging in the popup may still appear (seconds).
# Covers users who stay on a non-desk page for a bit before opening the desk.
PENDING_SECONDS = 30 * 60


def _cache():
	"""frappe.cache is an object in v15+ and a function in older versions."""
	c = frappe.cache
	return c if hasattr(c, "set_value") else c()


def _pending_key(user):
	return f"apex_totd:pending:{user}"


def mark_login(login_manager=None):
	"""Hook: on_session_creation. Runs only when a user actually logs in."""
	user = getattr(login_manager, "user", None) or frappe.session.user
	if user and user != "Guest":
		_cache().set_value(_pending_key(user), 1, expires_in_sec=PENDING_SECONDS)


@frappe.whitelist()
def get_thought_of_the_day(preview=0):
	"""Return today's thought, but only once, right after a fresh login.

	The login hook above sets a short-lived flag; this method reads and clears it,
	so refreshing, opening new tabs or navigating never shows the popup again.
	A System Manager can pass preview=1 to see the popup any time (for testing).
	"""
	user = frappe.session.user
	if user == "Guest":
		return None

	is_preview = frappe.utils.cint(preview) and "System Manager" in frappe.get_roles()
	if not is_preview:
		cache = _cache()
		key = _pending_key(user)
		if not cache.get_value(key):
			return None
		cache.delete_value(key)

	return _todays_thought()


def _todays_thought():
	"""Today's enabled Daily Thought (System Settings time zone).
	Falls back to the most recent earlier one; None if the DocType is empty."""
	date = today()
	fields = ["thought", "author", "thought_date"]

	row = frappe.db.get_value(
		"Daily Thought", {"thought_date": date, "enabled": 1}, fields, as_dict=True
	)
	if not row:
		rows = frappe.get_all(
			"Daily Thought",
			filters={"enabled": 1, "thought_date": ["<", date]},
			fields=fields,
			order_by="thought_date desc",
			limit_page_length=1,
		)
		row = rows[0] if rows else None

	if not row:
		return None

	return {
		"text": (row.thought or "").strip(),
		"author": (row.author or "").strip(),
		"date": str(row.thought_date),
	}
