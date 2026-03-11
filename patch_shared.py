import re

with open("components/timetable/shared-collaboration.tsx", "r") as f:
    code = f.read()

# Replace the component declaration
code = code.replace(
    "export default function TimetableCollaborationPage() {",
    "export function SharedCollaboration({ mode = 'hub' }: { mode?: 'hub' | 'analysis' | 'log' }) {"
)

# Render conditionally at the bottom
# Look for <div className="space-y-6"> and the children
hub_section = 'mode === "hub" && (\n        <>\n'
hub_section_end = '\n        </>\n      )'

# We need to correctly wrap the Activity Analysis and Activity Log
code = code.replace(
    "<Card>\n          <CardHeader>\n            <CardTitle>Collaboration Activity Analysis</CardTitle>",
    "{mode === 'analysis' && (\n        <Card>\n          <CardHeader>\n            <CardTitle>Collaboration Activity Analysis</CardTitle>"
)

code = code.replace(
    "            </TableBody>\n            </Table>\n          </CardContent>\n        </Card>",
    "            </TableBody>\n            </Table>\n          </CardContent>\n        </Card>\n      )}"
)

code = code.replace(
    "        <Card>\n          <CardHeader>\n            <CardTitle>Collaboration Activity Log</CardTitle>",
    "        {mode === 'log' && (\n        <Card>\n          <CardHeader>\n            <CardTitle>Collaboration Activity Log</CardTitle>"
)
code = code.replace(
    "                  </div>\n                </div>\n              ))\n            )}\n          </CardContent>\n        </Card>",
    "                  </div>\n                </div>\n              ))\n            )}\n          </CardContent>\n        </Card>\n      )}"
)

# And wrap the first part (hub) with mode == 'hub'.
# The first part starts right under {error} and {success} alerts
first_grid_start = '<div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">'
code = code.replace(
    first_grid_start,
    '{mode === "hub" && (\n        <>\n        ' + first_grid_start
)

# The end of the hub part is just before Collaboration Activity Analysis
# Wait, Collaboration Activity Analysis replacement had <Card>
code = code.replace(
    "{mode === 'analysis' && (\n        <Card>\n          <CardHeader>\n            <CardTitle>Collaboration Activity Analysis</CardTitle>",
    "\n        </>\n      )}\n\n      {mode === 'analysis' && (\n        <Card>\n          <CardHeader>\n            <CardTitle>Collaboration Activity Analysis</CardTitle>"
)

# We also need to add more filters for the Timetable Hub UI!
code = code.replace(
    'const [filterKind, setFilterKind] = useState<FilterKind>("semester-section");\n  const [selectedSemesterSection, setSelectedSemesterSection] = useState("");\n  const [selectedFacultyId, setSelectedFacultyId] = useState("");\n  const [selectedRoomId, setSelectedRoomId] = useState("");',
    """const [hubSemester, setHubSemester] = useState<string>("all");
  const [hubSection, setHubSection] = useState<string>("all");
  const [hubFacultyId, setHubFacultyId] = useState<string>("all");
  const [hubRoomId, setHubRoomId] = useState<string>("all");
  const [hubCourseId, setHubCourseId] = useState<string>("all");
  const [hubProgramId, setHubProgramId] = useState<string>("all");
  const [filterKind, setFilterKind] = useState<FilterKind>("semester-section"); // keep for legacy code
  const [selectedSemesterSection, setSelectedSemesterSection] = useState("");
  const [selectedFacultyId, setSelectedFacultyId] = useState("");
  const [selectedRoomId, setSelectedRoomId] = useState("");"""
)

# Filtering logic rewrite
# find `const filteredSlots = useMemo(() => {` and rewrite it
filter_regex = r"const filteredSlots = useMemo\(\(\) => \{.+?\}, \[filterKind, payload, selectedFacultyId, selectedRoomId, selectedSemesterSection\]\);"
new_filter_logic = """const filteredSlots = useMemo(() => {
    if (!payload) return [];
    
    // We get course map to find semester and program ids
    const courseMap = new Map(payload.courseData.map(c => [c.id, c]));
    
    return payload.timetableData.filter((slot) => {
      // 1. Semester & Section
      const c = courseMap.get(slot.courseId);
      const slotSemester = c?.semesterNumber ?? payload.termNumber;
      
      if (hubSemester !== "all" && String(slotSemester) !== hubSemester) return false;
      if (hubSection !== "all" && slot.section.toUpperCase() !== hubSection.toUpperCase()) return false;
      
      // 2. Faculty
      if (hubFacultyId !== "all") {
        const slotFacs = [slot.facultyId, ...(slot.assistantFacultyIds || [])];
        if (!slotFacs.includes(hubFacultyId)) return false;
      }
      
      // 3. Room
      if (hubRoomId !== "all" && slot.roomId !== hubRoomId) return false;
      
      // 4. Course
      if (hubCourseId !== "all" && slot.courseId !== hubCourseId) return false;
      
      // 5. Program (via course)
      if (hubProgramId !== "all" && c?.programId !== hubProgramId) return false;

      if (isRemovedLegacySlotRange(slot.startTime, slot.endTime)) return false;
      const slotIsLunch = isCanonicalLunchRange(slot.startTime, slot.endTime);
      if (overlapsCanonicalLunchWindow(slot.startTime, slot.endTime) && !slotIsLunch) return false;

      return true;
    });
  }, [payload, hubSemester, hubSection, hubFacultyId, hubRoomId, hubCourseId, hubProgramId]);"""

code = re.sub(filter_regex, new_filter_logic, code, flags=re.DOTALL)

# Add SelectUI for the hub
ui_filter_regex = r'<div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">.+?<WeeklyTimetableGrid'
# Replace it using re 

with open("components/timetable/shared-collaboration.tsx", "w") as f:
    f.write(code)

