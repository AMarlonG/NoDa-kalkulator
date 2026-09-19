export interface TeacherSalary {
  Rolle: 'Assistent' | 'Danselærer' | 'Dansepedagog';
  Ansiennitet: number;
  Lønnstrinn: number;
  Timelønn: number;
}

export const teacherSalaryData: TeacherSalary[] = [
  {
    Rolle: 'Assistent',
    Ansiennitet: 0,
    Lønnstrinn: 1,
    Timelønn: 315,
  },
  {
    Rolle: 'Assistent',
    Ansiennitet: 2,
    Lønnstrinn: 2,
    Timelønn: 350,
  },
  {
    Rolle: 'Assistent',
    Ansiennitet: 4,
    Lønnstrinn: 3,
    Timelønn: 366,
  },
  {
    Rolle: 'Assistent',
    Ansiennitet: 6,
    Lønnstrinn: 4,
  Timelønn: 383,
  },
  {
    Rolle: 'Assistent',
    Ansiennitet: 8,
    Lønnstrinn: 5,
    Timelønn: 403,
  },
  {
    Rolle: 'Danselærer',
    Ansiennitet: 0,
    Lønnstrinn: 6,
    Timelønn: 466,
  },
  {
    Rolle: 'Danselærer',
    Ansiennitet: 2,
    Lønnstrinn: 7,
    Timelønn: 490,
  },
  {
    Rolle: 'Danselærer',
    Ansiennitet: 4,
    Lønnstrinn: 8,
    Timelønn: 515,
  },
  {
    Rolle: 'Danselærer',
    Ansiennitet: 6,
    Lønnstrinn: 9,
    Timelønn: 543,
  },
  {
    Rolle: 'Danselærer',
    Ansiennitet: 8,
    Lønnstrinn: 10,
    Timelønn: 569,
  },
  {
    Rolle: 'Danselærer',
    Ansiennitet: 10,
    Lønnstrinn: 11,
    Timelønn: 599,
  },
  {
    Rolle: 'Danselærer',
    Ansiennitet: 12,
    Lønnstrinn: 12,
    Timelønn: 631,
  },
  {
    Rolle: 'Dansepedagog',
    Ansiennitet: 0,
    Lønnstrinn: 12,
    Timelønn: 631,
  },
  {
    Rolle: 'Dansepedagog',
    Ansiennitet: 2,
    Lønnstrinn: 13,
    Timelønn: 663,
  },
  {
    Rolle: 'Dansepedagog',
    Ansiennitet: 4,
    Lønnstrinn: 14,
    Timelønn: 697,
  },
  {
    Rolle: 'Dansepedagog',
    Ansiennitet: 6,
    Lønnstrinn: 15,
    Timelønn: 734,
  },
  {
    Rolle: 'Dansepedagog',
    Ansiennitet: 8,
    Lønnstrinn: 16,
    Timelønn: 768,
  },
  {
    Rolle: 'Dansepedagog',
    Ansiennitet: 10,
    Lønnstrinn: 17,
    Timelønn: 809,
  },
  {
    Rolle: 'Dansepedagog',
    Ansiennitet: 12,
    Lønnstrinn: 18,
    Timelønn: 848,
  },
  {
    Rolle: 'Dansepedagog',
    Ansiennitet: 14,
    Lønnstrinn: 19,
    Timelønn: 889,
  },
];
