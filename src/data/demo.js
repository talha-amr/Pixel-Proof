export const statuses = ['Open', 'In Progress', 'Resolved'];
export const severities = ['Low', 'Medium', 'High'];
export const initialProjects = [
  { id: 'p1', name: 'Studio North', url: 'https://studio-north.example', code: 'NORTH24', initials: 'SN', color: '#6257E8', description: 'Creative agency website' },
  { id: 'p2', name: 'Forma Store', url: 'https://forma.example', code: 'FORMA24', initials: 'FS', color: '#16856D', description: 'Lifestyle e-commerce' },
  { id: 'p3', name: 'Orbit Dashboard', url: 'https://orbit.example', code: 'ORBIT24', initials: 'OD', color: '#B56B39', description: 'Analytics dashboard' },
];
export const initialIssues = [
  { id: 'PP-101', projectId: 'p1', title: 'Primary button overlaps text', description: 'On mobile, the hero call-to-action sits too close to the heading and overlaps the last line.', expected: 'The button should appear below the heading with consistent spacing.', severity: 'High', status: 'Open', reporter: 'Alex Morgan', assignee: 'Unassigned', date: 'Dec 3, 2026', pin: { x: .52, y: .59 } },
  { id: 'PP-102', projectId: 'p1', title: 'Navigation links misaligned', description: 'The navigation menu is not centered on smaller screens.', expected: 'Align navigation items evenly.', severity: 'Medium', status: 'In Progress', reporter: 'Alex Morgan', assignee: 'Jordan Lee', date: 'Dec 2, 2026', pin: { x: .81, y: .15 } },
  { id: 'PP-103', projectId: 'p1', title: 'Footer spacing inconsistent', description: 'The footer has uneven horizontal spacing.', expected: 'Use equal padding on each side.', severity: 'Low', status: 'Resolved', reporter: 'Alex Morgan', assignee: 'Jordan Lee', date: 'Dec 1, 2026', pin: { x: .35, y: .90 } },
  { id: 'PP-104', projectId: 'p2', title: 'Product title wraps incorrectly', description: 'Long product names wrap outside their card.', expected: 'Keep title text inside the card.', severity: 'Medium', status: 'Open', reporter: 'Alex Morgan', assignee: 'Unassigned', date: 'Dec 2, 2026', pin: { x: .3, y: .42 } },
];
