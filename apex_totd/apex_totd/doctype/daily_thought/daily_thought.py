import frappe
from frappe import _
from frappe.model.document import Document

MAX_LENGTH = 220  # keeps the quote readable inside the popup


class DailyThought(Document):
	def validate(self):
		self.thought = (self.thought or "").strip()
		self.author = (self.author or "").strip()
		if len(self.thought) > MAX_LENGTH:
			frappe.throw(
				_("Please keep the thought under {0} characters so it fits the popup.").format(MAX_LENGTH)
			)
