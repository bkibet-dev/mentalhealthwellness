export interface CrisisContact {
  type: 'call' | 'whatsapp';
  name: string;
  href: string;
  display: string;
  detail: string;
  source: string;
}

export const crisisContacts: CrisisContact[] = [
  {
    type: 'call',
    name: 'National psychosocial support helpline',
    href: 'tel:1919',
    display: '1919',
    detail: 'Free • weekdays 7am–7pm • also takes walk-in clients at Huduma Centres',
    source: 'Huduma Centre counselling services',
  },
  {
    type: 'whatsapp',
    name: 'Huduma Centre WhatsApp counselling',
    href: 'https://wa.me/254747191919',
    display: '0747 191 919',
    detail: 'Free • weekdays 7am–7pm',
    source: 'Huduma Centre counselling services',
  },
  {
    type: 'call',
    name: 'Befrienders Kenya',
    href: 'tel:+254722178177',
    display: '0722 178 177',
    detail: 'Free, confidential support • weekdays 9am–5pm • also by SMS and WhatsApp',
    source: 'Befrienders Kenya',
  },
];

export const crisisGuidance: string[] = [
  'If you or someone near you is in immediate physical danger, get to the nearest health facility or hospital emergency department right away — the lines below are not a 24-hour emergency service.',
  'The contacts below are free and staffed by real people, weekdays during the hours listed on each one. Outside those hours, tell one person you trust what is going on — a family member, a friend, a teacher, a religious leader, a colleague. Saying it out loud to someone is a real step, not a small one.',
  'Your county health office can also point you toward mental health services near you.',
];
