import { Button } from '../../components/ui/button.js';
import { messages } from '../../i18n/es.js';

export function ObjectiveFormFields({
  taskCount,
  onAddTask,
}: {
  taskCount: number;
  onAddTask: () => void;
}) {
  return (
    <>
      <label>
        {messages.objectiveTitle}
        <input name="title" required maxLength={180} />
      </label>
      <label>
        {messages.description}
        <textarea name="description" maxLength={2000} />
      </label>
      <label>
        {messages.doneWhen}
        <textarea name="doneWhen" required maxLength={2000} />
      </label>
      <div className="objective-task-fields">
        <h3>{messages.objectiveTasks}</h3>
        {Array.from({ length: taskCount }, (_, index) => (
          <fieldset key={index}>
            <legend>{messages.objectiveTask(index + 1)}</legend>
            <label>
              {messages.taskTitle}
              <input name={`task-${index}-title`} maxLength={180} />
            </label>
            <label>
              {messages.objectiveTaskType}
              <select name={`task-${index}-type`} defaultValue="implementation">
                {Object.entries(messages.objectiveTaskTypes).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            <label>
              {messages.branchOptional}
              <input name={`task-${index}-branch`} />
            </label>
            <label>
              {messages.validationOptional}
              <input name={`task-${index}-validation`} maxLength={1000} />
            </label>
          </fieldset>
        ))}
        <Button type="button" onClick={onAddTask}>
          {messages.addObjectiveTask}
        </Button>
      </div>
    </>
  );
}
