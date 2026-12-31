app_name = "apex_totd"
app_title = "Apex TOTD"
app_publisher = "Apex Softnet"
app_description = "Thought of the Day welcome popup for the ERPNext desk"
app_email = ""
app_license = "mit"

# Load the Thought of the Day popup on every desk page
app_include_js = "/assets/apex_totd/js/thought_of_the_day.js"

# Remember that the user has just logged in, so the popup shows only then
on_session_creation = "apex_totd.api.mark_login"

fixtures = [
    {"dt": "Role", "filters": [["name", "like", "Apex%"]]},
    {"dt": "Custom DocPerm", "filters": [["role", "like", "Apex%"]]},
    {"dt": "Workflow State"},
    {"dt": "Workflow Action Master"},
    {"dt": "Workflow", "filters": [["name", "like", "Apex%"]]},
    {"dt": "Client Script", "filters": [["module", "like", "Apex%"]]},
	{"dt": "Server Script", "filters": [["module", "like", "Apex%"]]},
]

after_install = "apex_totd.seed_2027.execute"
