
import React from 'react';
import { Task } from '../types';
import TaskItem from './TaskItem';
import { useTranslation } from '../contexts/LanguageContext';

interface TaskListProps {
  tasks: Task[];
  onToggleTask: (taskId: number) => void;
}

const TaskList: React.FC<TaskListProps> = ({ tasks, onToggleTask }) => {
  const { t } = useTranslation();

  if (tasks.length === 0) {
    return (
      <div className="bg-white rounded-2xl p-6 flex-grow flex items-center justify-center text-center shadow-sm h-full">
        <div>
          <h3 className="text-gray-600 font-semibold text-lg">{t('all_tasks_complete')}</h3>
          <p className="text-gray-400 mt-2">{t('add_new_task_to_start')}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl p-4 md:p-6 flex-grow shadow-sm h-full flex flex-col overflow-hidden">
      <div className="relative flex-grow overflow-y-auto pr-2 no-scrollbar">
        <div className="absolute left-5 top-0 bottom-0 w-0.5 bg-gray-200" aria-hidden="true"></div>
        <ul className="space-y-3 pb-4">
          {tasks.map((task) => (
            <TaskItem key={task.id} task={task} onToggleTask={onToggleTask} />
          ))}
        </ul>
      </div>
    </div>
  );
};

export default TaskList;
