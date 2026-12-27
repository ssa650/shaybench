import { test, exact, json, type Bank } from './spec.ts'

const edit = (instruction: string, source: string, output: string) =>
  test(instruction, [exact(output, 'Exact response', output.length > 42 ? 'long' : 'text')], { source })
const extract = (instruction: string, source: string, output: object) =>
  test(
    instruction + ' Return only JSON. Object key order and whitespace outside strings are ignored.',
    [json(output)],
    { source },
  )
export const instructions: Bank = {
  1: edit(
    'Write each word’s first letter in uppercase, without spaces or punctuation.',
    'real time inventory monitoring system',
    'RTIMS',
  ),
  2: edit(
    'Remove the square brackets and replace the underscore with a single space. Preserve case.',
    '[Review_Queue]',
    'Review Queue',
  ),
  3: edit('Convert this date to YYYY-MM-DD, including leading zeros.', 'March 7, 2028', '2028-03-07'),
  4: edit(
    'Keep only even numbers in their original order. Join them with commas and no spaces.',
    '11 4 18 13 7 6 3 24',
    '4,18,6,24',
  ),
  5: edit(
    'Reverse the word order, retaining each word’s own spelling and capitalization. Separate words with one space.',
    'Lamps shine after dark',
    'dark after shine Lamps',
  ),
  6: extract(
    'Extract the ticket code as a string, item count as an integer and shipped status as a boolean. Use keys ticket, count and shipped.',
    'Ticket MX-091 contains 12 items. It has been packed but has not shipped.',
    { ticket: 'MX-091', count: 12, shipped: false },
  ),
  7: edit(
    'Remove duplicates case-insensitively. Keep the original spelling of the first occurrence. Use a vertical bar as the only separator.',
    'Moss, fern, MOSS, Reed, Fern, reed, Clay',
    'Moss|fern|Reed|Clay',
  ),
  8: edit(
    'Take words 2, 5, 8 and 11 using one-based positions. Uppercase those four words and join with hyphens.',
    'All quiet roads turn north before the haze of late summer lifts',
    'QUIET-NORTH-HAZE-SUMMER',
  ),
  9: edit(
    'Lowercase, remove all punctuation except hyphens, replace whitespace runs with hyphens, then collapse repeated hyphens.',
    'The  Quick---Start: A New Guide!',
    'the-quick-start-a-new-guide',
  ),
  10: extract(
    'Return an array of the names for active rows with score at least 8 in ascending numerical ID order.',
    'ID,Name,Active,Score\n12,Kay,true,10\n3,Sam,false,9\n2,Ari,true,8\n7,Lin,true,7\n10,Jo,true,9',
    ['Ari', 'Jo', 'Kay'],
  ),
  11: edit(
    'For each item, keep the first two and last two characters and replace each middle character with an asterisk. Replace the separators with one space.',
    'NY38246A;LA571B;PR80817X',
    'NY****6A LA**1B PR****7X',
  ),
  12: edit(
    'Sort by ascending ASCII order, including case. Separate words with a comma and a single space.',
    'yam Apple axe fig Fern art',
    'Apple, Fern, art, axe, fig, yam',
  ),
  13: edit(
    'Sort the unique numbers, then replace every run of two or more consecutive integers by its endpoints joined with a hyphen. Separate entries with commas and no spaces.',
    '9 2 4 12 13 7 2 8 3 16 1',
    '1-4,7-9,12-13,16',
  ),
  14: edit(
    'Alternate upper and lower case across letters only, starting with uppercase. Spaces and numbers stay unchanged and do not reset the sequence.',
    'pearl 27 river 8 stone',
    'PeArL 27 rIvEr 8 StOnE',
  ),
  15: extract(
    'Group active orders by store. For each store return an object with keys ids (string array in input order) and total (sum of active quantities). Omit stores with no active orders.',
    'A 01 8 active\nB 02 5 held\nA 03 2 active\nC 04 7 active\nB 05 8 held\nC 06 1 active',
    { A: { ids: ['01', '03'], total: 10 }, C: { ids: ['04', '06'], total: 8 } },
  ),
  16: edit(
    'Start with open. Apply the following rules in order, overwriting prior status on each match. Days above 5 gives late, paid gives closed, a dispute gives review, and a full refund gives refunded. Return statuses in row order joined with slashes, no spaces.',
    'days paid dispute full_refund\n7 yes no no\n2 no yes no\n5 no no no\n8 yes yes yes\n6 no no no',
    'closed/review/open/refunded/late',
  ),
  17: edit(
    'Keep items with an even final digit. Drop the digits from each retained item. Preserve the first letter, replace every other letter with #, then reverse the order of the resulting items. Join with one space.',
    'Pine4 Ash7 Fir2 Hazel6 Elm9 Oak0',
    'O## H#### F## P###',
  ),
  18: edit(
    'Use original one-based word positions. Drop all multiples of 3. Reverse the letters in remaining even-position words and lowercase the other retained words. Join with single spaces.',
    'The Amber tree Has Nine Old branches Along Its Foot',
    'the rebmA saH nine branches gnolA tooF',
  ),
  19: extract(
    'Group names by team, dropping repeated names within each team. Return a JSON array of arrays. Order teams by decreasing unique member count, then alphabetical team code. Each inner array starts with the team code followed by names in first-seen order.',
    'K Ana\nB Eli\nK Ben\nA Pia\nB Kia\nA Rex\nK Ana\nK Uma',
    [
      ['K', 'Ana', 'Ben', 'Uma'],
      ['A', 'Pia', 'Rex'],
      ['B', 'Eli', 'Kia'],
    ],
  ),
  20: edit(
    'Keep codes with two uppercase letters, a hyphen and three digits whose digit sum is divisible by 3. Deduplicate, then sort by numeric suffix ascending and prefix descending for ties. Remove hyphens. Join with commas, no spaces.',
    'AB-030 BA-003 CD-111 Ab-003 EF-012 GH-001 BA-003 ZZ-030 XY-333 Q-012 AB-300',
    'BA003,EF012,ZZ030,AB030,CD111,AB300,XY333',
  ),
}
