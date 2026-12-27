import { test, exact, choose, type Bank } from './spec.ts'

function inbox(instruction: string, rows: string[], targets: number[]) {
  const criteria = rows.map((row, i) => exact(targets.includes(i) ? '1' : '0', row, 'toggle'))
  return test(instruction + ' Select all matching messages and leave the rest unselected.', criteria, {
    workspace: 'Inbox',
  })
}

function store(instruction: string, rows: string[], qty: number[]) {
  return test(
    instruction + ' Set quantities for the full cart and leave other quantities at zero.',
    rows.map((row, i) => exact(String(qty[i]), row, 'quantity')),
    { workspace: 'Store' },
  )
}

function directory(
  instruction: string,
  source: string,
  name: string,
  department: string,
  site: string,
  mail: string,
) {
  return test(
    instruction,
    [
      exact(name, 'Display name'),
      choose('Department', department, ['Operations', 'Research', 'Design', 'Support', 'Sales']),
      choose('Office', site, ['Toronto', 'Vancouver', 'Seattle', 'Remote']),
      exact(mail, 'Contact email'),
    ],
    { source, workspace: 'Directory' },
  )
}
function booking(
  instruction: string,
  rows: string[],
  code: string,
  people: number,
  preference: string,
  extras: string,
) {
  return test(
    instruction +
      ' Choose the cheapest eligible option by listed price per guest. Enter the party size and requested preferences.',
    [
      choose(
        'Reservation',
        code,
        rows.map((r) => r.split('|')[0]),
      ),
      choose('Guests', String(people), ['1', '2', '3', '4', '5', '6']),
      choose('Seat or room preference', preference, [
        'No preference',
        'Window',
        'Aisle',
        'Quiet',
        'Near lift',
      ]),
      choose('Add-on', extras, ['None', 'Breakfast', 'Baggage', 'Parking', 'Projector']),
    ],
    { workspace: 'Booking', table: rows.map((row) => row.split('|')) },
  )
}

function ticket(
  instruction: string,
  source: string,
  id: string,
  team: string,
  priority: string,
  state: string,
) {
  return test(
    instruction,
    [
      exact(id, 'Case ID'),
      choose('Assign to', team, ['Billing', 'Logistics', 'Product', 'Accounts', 'Retail']),
      choose('Priority', priority, ['P1', 'P2', 'P3', 'P4']),
      choose('Next status', state, ['Open', 'Waiting for customer', 'Escalated', 'Resolved']),
    ],
    { source, workspace: 'Help desk' },
  )
}
export const browser: Bank = {
  1: inbox(
    'Mark only completed deliveries, excluding dispatch notices.',
    [
      'Parcel Desk|Order 81 delivered|08:13',
      'Warehouse|Order 82 dispatched|09:20',
      'Parcel Desk|Order 79 delivered|09:31',
      'Store|Order 78 canceled|10:40',
      'ShipCo|Order 90 out for delivery|11:04',
    ],
    [0, 2],
  ),
  2: store(
    'Buy two blue pens and three A5 notebooks.',
    ['Pen · black|2', 'Pen · blue|3', 'Notebook · A4|8', 'Notebook · A5|5', 'Pencil · blue|2'],
    [0, 2, 0, 3, 0],
  ),
  3: directory(
    'Create a profile from the note. Keep the spelling exactly as supplied.',
    'Mika Lee joins Design in Toronto. Contact mika@example.test.',
    'Mika Lee',
    'Design',
    'Toronto',
    'mika@example.test',
  ),
  4: booking(
    'Book for two guests leaving after 10:00. Request a window seat and no add-ons.',
    ['R1|09:40|$18', 'R2|10:00|$20', 'R3|10:15|$24', 'R4|10:50|$32'],
    'R3',
    2,
    'Window',
    'None',
  ),
  5: ticket(
    'Create an open case. Route invoice issues to Billing and use P3 for individual requests.',
    'Case TK-041 · One customer needs a replacement invoice.',
    'TK-041',
    'Billing',
    'P3',
    'Open',
  ),
  6: inbox(
    'Archive calendar reminders before noon only. Keep canceled events and personal notes.',
    [
      'Calendar|Reminder · Weekly sync|08:15',
      'Calendar|Canceled · Design|09:15',
      'Max|Reminder · Lunch|10:00',
      'Calendar|Reminder · Check-in|11:59',
      'Calendar|Reminder · Review|12:00',
      'Calendar|Reminder · Briefing|15:45',
    ],
    [0, 3],
  ),
  7: store(
    'Order exactly 12 mugs at minimum cost. Packs cannot be split.',
    ['Mug · single|6', 'Mug · 3 pack|15', 'Mug · 4 pack|18', 'Mug · 5 pack|22'],
    [0, 0, 3, 0],
  ),
  8: directory(
    'Use the most recent approved change for each field. Ignore pending requests.',
    'Current · Sol Chen, Sales, Seattle, sol@example.test\nApproved · transfer to Support, work remotely\nPending · Toronto office\nApproved · email sol.c@example.test',
    'Sol Chen',
    'Support',
    'Remote',
    'sol.c@example.test',
  ),
  9: booking(
    'Three travelers need a direct train leaving at or after 08:30 with at least three seats left. They want an aisle seat and baggage. Columns are ID, departure, changes, seats and price.',
    ['A|08:29|0|4|$28', 'B|09:00|1|6|$24', 'C|09:30|0|3|$35', 'D|08:50|0|2|$23', 'E|10:00|0|5|$37'],
    'C',
    3,
    'Aisle',
    'Baggage',
  ),
  10: ticket(
    'Classify the active case. Missing items go to Logistics. More than 10 affected orders require P2 and escalation. Otherwise assign P3 and keep open.',
    'Closed TK-211 · 7 delayed orders.\nActive TK-221 · 13 orders missing an accessory.',
    'TK-221',
    'Logistics',
    'P2',
    'Escalated',
  ),
  11: inbox(
    'Flag messages marked urgent from Ops or Finance. Ignore replies and notices marked resolved.',
    [
      'Ops|Urgent · Vendor change|08:10',
      'Finance|Re: Urgent · Vendor change|09:00',
      'Ops|Urgent · Resolved|09:12',
      'Finance|Urgent · Review due|10:27',
      'Sales|Urgent · Proposal due|10:45',
      'Ops|Weekly report|11:42',
      'Ops|Urgent · Staffing|12:21',
    ],
    [0, 3, 6],
  ),
  12: store(
    'Stock exactly 10 folders and 6 markers for the lowest total price.',
    ['Folder · pair|5', 'Folder · 5 pack|11', 'Marker · single|4', 'Marker · pair|6', 'Marker · 3 pack|10'],
    [0, 2, 0, 3, 0],
  ),
  13: directory(
    'Copy the current subscriber into the new record, applying the latest approved update. Contact email must use the first initial followed by the full surname, lowercase, at example.test.',
    'Current · Devon Park, Operations, Vancouver\nApproved · Research in Seattle\nDraft · Sales in Toronto\nApproved · surname changes to Kim',
    'Devon Kim',
    'Research',
    'Seattle',
    'dkim@example.test',
  ),
  14: booking(
    'Four guests require a step-free room with capacity for all four. Select near lift and breakfast. Columns are ID, capacity, step-free and price.',
    ['A|3|Yes|$90', 'B|4|No|$85', 'C|6|Yes|$132', 'D|4|Yes|$114', 'E|5|No|$100'],
    'D',
    4,
    'Near lift',
    'Breakfast',
  ),
  15: ticket(
    'Select the largest unresolved incident. Login issues go to Accounts, checkout faults to Product. More than 50 users means P1, otherwise P2. Escalate if more than 30 users are affected.',
    'A-11 · 90 users · login · resolved\nA-12 · 47 users · checkout · unresolved\nA-13 · 51 users · login · unresolved\nA-14 · 50 users · checkout · unresolved',
    'A-13',
    'Accounts',
    'P1',
    'Escalated',
  ),
  16: inbox(
    'It is 13:30. Flag requests due in the next 90 minutes (including 15:00). Ignore completed or delegated requests. The time at right is the deadline.',
    [
      'Milo|Open · Quote|13:29',
      'Jo|Open · Review|13:45',
      'Ana|Delegated · Signoff|14:25',
      'Kai|Open · Renewal|14:35',
      'Nora|Complete · Audit|14:59',
      'Finn|Open · Forecast|15:00',
      'Ava|Open · Shipping|15:01',
      'Ren|Delegated · Return|13:55',
    ],
    [1, 3, 5],
  ),
  17: store(
    'Equip three desks with exactly one monitor, one cable and one stand each. Minimize total cost. Kits include one monitor and one cable. Each bundle contains one of all three items.',
    [
      'Monitor|112',
      'Cable|13',
      'Stand|34',
      'Kit|119',
      'Bundle|157',
      'Stands · 3 pack|90',
      'Cables · 3 pack|35',
    ],
    [0, 0, 0, 3, 0, 1, 0],
  ),
  18: directory(
    'Migrate the active user with the newest approved transfer. Ignore drafts. Format the display name as Surname, Given. Use first.last@example.test in lowercase.',
    'A · Mila Chen · Sales → Research · Toronto · approved Jan 5 · active\nB · Luca Roy · Design → Support · Seattle · approved Jan 7 · inactive\nC · Ivo Lin · Sales → Operations · Remote · approved Jan 6 · active\nD · Hana Kim · Sales → Support · Toronto · draft Jan 9 · active',
    'Lin, Ivo',
    'Operations',
    'Remote',
    'ivo.lin@example.test',
  ),
  19: booking(
    'Five people need a quiet room with a projector available. It must cover the whole session from 10:15 to 12:30, including a 15-minute setup before the session. Request the projector. Columns are ID, hours, capacity, projector and price.',
    [
      'N1|10:15–13:00|6|Yes|$21',
      'N2|09:00–12:30|5|Yes|$33',
      'N3|09:30–12:20|8|Yes|$25',
      'N4|09:00–14:00|6|No|$16',
      'N5|10:00–13:30|5|Yes|$35',
      'N6|09:30–13:30|4|Yes|$15',
    ],
    'N2',
    5,
    'Quiet',
    'Projector',
  ),
  20: ticket(
    'Handle the oldest open refund dispute with a receipt. Standard disputes go to Billing at P3, but in-store purchases go to Retail. Raise to P2 and escalate if the amount exceeds $250, except pending reviews must remain open.',
    'R-19 · Feb 1 · $499 · online · no receipt · open\nR-21 · Feb 2 · $540 · online · receipt · resolved\nR-22 · Feb 3 · $255 · in-store · receipt · open, pending review\nR-23 · Feb 4 · $325 · online · receipt · open',
    'R-22',
    'Retail',
    'P2',
    'Open',
  ),
}
