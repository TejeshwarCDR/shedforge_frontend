import re

def main():
    base_dir = "."
    log_file = f"{base_dir}/app/(portal)/collaboration-log/page.tsx"
    analysis_file = f"{base_dir}/app/(portal)/collaboration-analysis/page.tsx"
    hub_file = f"{base_dir}/app/(portal)/timetable-collaboration/page.tsx"

    with open(hub_file, "r") as f:
        content = f.read()

    # For log: we just need the Activity Log part
    log_content = content.replace("TimetableCollaborationPage", "CollaborationLogPage")
    # For analysis: we just need the Activity Analysis part
    analysis_content = content.replace("TimetableCollaborationPage", "CollaborationAnalysisPage")

    # Let's save them as starting points, but practically, the user might just want the sidebar updated and the pages separated. We can write a specific react component for them.
    # Actually, let's write specialized, clean files using react and save them directly.
