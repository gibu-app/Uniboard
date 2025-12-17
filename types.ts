// FIX: Import React to resolve "Cannot find namespace 'React'" error.
import React from 'react';

export type TaskIconType = 'university' | 'personal_study' | 'sport';

export interface Task {
  id: number;
  name: string;
  icon: TaskIconType;
  completed: boolean;
  color: string;
}

export interface Language {
  code: string;
  name: string;
  flag: React.ComponentType<{ className?: string }>;
}