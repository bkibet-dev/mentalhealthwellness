export interface Right {
  id: string;
  title: string;
  body: string;
  source: string;
  sourceKey: 'knchr' | 'taskforce' | 'act2022';
}

export const rights: Right[] = [
  {
    id: 'rights-never-switch-off',
    title: 'Your rights do not switch off',
    body: "Having a mental health condition is never a valid reason to take away someone's human rights or fundamental freedoms. What you want and prefer about your own care has to be respected.",
    source: 'KNCHR, World Mental Health Day statement, 2023',
    sourceKey: 'knchr',
  },
  {
    id: 'rights-accessible-care',
    title: 'Care you can actually reach',
    body: 'The Mental Health (Amendment) Act, 2022 sets out a right to appropriate, affordable and accessible physical and mental health care — plus counselling, rehabilitation and after-care support.',
    source: 'Mental Health (Amendment) Act, 2022',
    sourceKey: 'act2022',
  },
  {
    id: 'rights-substance-suicidal',
    title: 'Substance use and suicidal thoughts count',
    body: 'The 2022 Act widened who is protected: it covers people diagnosed with alcohol or substance use disorder, and people experiencing suicidal thoughts or behaviour.',
    source: 'Mental Health (Amendment) Act, 2022',
    sourceKey: 'act2022',
  },
  {
    id: 'rights-no-shackling',
    title: 'No shackling. No indefinite detention.',
    body: "KNCHR calls for an end to the detention or shackling of people with mental health care needs — including by families, health institutions and faith-based organisations. In 2022 the High Court ended detention \"at the President's pleasure\".",
    source: 'KNCHR 2023; Kimaru & 17 others v Attorney General, Petition 226 of 2020',
    sourceKey: 'knchr',
  },
  {
    id: 'rights-legal-capacity',
    title: 'The right to decide, with support',
    body: 'Legal capacity means being recognised as someone who can make decisions about your own life. Practitioners and caregivers are asked to support that decision-making — not to replace it.',
    source: 'KNCHR, World Mental Health Day statement, 2023',
    sourceKey: 'knchr',
  },
  {
    id: 'rights-not-unusual',
    title: 'You are not unusual',
    body: "Around 1 in 10 Kenyans lives with a common mental health condition, and up to a quarter of people seen as outpatients in general health facilities. Mental illness makes up 13% of the country's total disease burden.",
    source: 'Report of the Taskforce on Mental Health, 2020',
    sourceKey: 'taskforce',
  },
];

export const sourceLabels = {
  knchr: { short: 'KNCHR 2023', long: 'KNCHR World Mental Health Day statement, 2023' },
  taskforce: { short: 'Taskforce 2020', long: 'Report of the Taskforce on Mental Health, 2020' },
  act2022: { short: 'MH Act 2022', long: 'Mental Health (Amendment) Act, 2022' },
};
