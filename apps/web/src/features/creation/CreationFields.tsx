import { Input } from '../../components/ui/input.js';
import { Label } from '../../components/ui/label.js';
import { Textarea } from '../../components/ui/textarea.js';
import { messages } from '../../i18n/es.js';
import type { CreationFieldsProps } from '../../types/index.js';

export function CreationFields({ target, parentBranchName }: CreationFieldsProps) {
  if (target.kind === 'project') {
    return (
      <>
        <Label>
          {messages.name}
          <Input
            name="name"
            required
            maxLength={120}
            autoFocus
            placeholder={messages.projectPlaceholder}
          />
        </Label>
        <Label>
          {messages.description} <span className="optional">{messages.optional}</span>
          <Textarea
            name="description"
            rows={3}
            maxLength={2000}
            placeholder={messages.goalPlaceholder}
          />
        </Label>
      </>
    );
  }

  if (target.kind === 'root-branch' || target.kind === 'child-branch') {
    return (
      <>
        <Label>
          {messages.branchName}
          <Input
            name="name"
            required
            maxLength={120}
            autoFocus
            placeholder={messages.branchPlaceholder}
          />
        </Label>
        <Label>
          {messages.description}
          <Textarea
            name="description"
            required
            maxLength={2000}
            rows={3}
            placeholder={messages.branchDescriptionPlaceholder}
          />
        </Label>
        {target.kind === 'child-branch' ? (
          <p className="parent-hint">{messages.parentBranch(parentBranchName)}</p>
        ) : null}
      </>
    );
  }

  return (
    <>
      <Label>
        {messages.taskTitle}
        <Input
          name="title"
          required
          maxLength={180}
          autoFocus
          placeholder={messages.taskPlaceholder}
        />
      </Label>
      <Label>
        {messages.description} <span className="optional">{messages.optional}</span>
        <Textarea
          name="description"
          rows={3}
          maxLength={4000}
          placeholder={messages.contextPlaceholder}
        />
      </Label>
    </>
  );
}
