import Dexie, { Table } from 'dexie';

export interface Survey {
  id?: number;
  title: string;
  description: string;
  questions: Question[];
  createdAt: Date;
  updatedAt: Date;
}

export interface Question {
  id: string;
  type: 'text' | 'choice' | 'checklist' | 'number' | 'date' | 'rating';
  question: string;
  required: boolean;
  options?: string[]; // For choice and checklist
  min?: number; // For number and rating
  max?: number; // For number and rating
}

export interface Response {
  id?: number;
  surveyId: number;
  answers: Record<string, any>;
  respondentName?: string;
  createdAt: Date;
}

export class SurveyDatabase extends Dexie {
  surveys!: Table<Survey>;
  responses!: Table<Response>;

  constructor() {
    super('SurveyDatabase');
    this.version(1).stores({
      surveys: '++id, title, createdAt',
      responses: '++id, surveyId, createdAt',
    });
  }
}

export const db = new SurveyDatabase();
