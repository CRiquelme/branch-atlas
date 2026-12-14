import { Input } from '../../components/ui/input.js';
import { Label } from '../../components/ui/label.js';
import { Textarea } from '../../components/ui/textarea.js';
import { messages } from '../../i18n/es.js';
import type { BranchKind } from '@branchatlas/shared';
import type { CreationFieldsProps } from '../../types/index.js';

export function CreationFields(props: CreationFieldsProps) {
  switch (props.target.kind) {
    case 'project':
      return renderProjectFields();
    case 'root-branch':
      return renderBranchFields(null, 'main');
    case 'child-branch':
      return renderBranchFields(props.parentBranchName, 'secondary');
    case 'task':
      return renderTaskFields();
  }
}

function renderProjectFields() {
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

function renderBranchFields(parentBranchName: string | null, defaultBranchKind: BranchKind) {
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
      <Label>
        {messages.branchKind}
        <select name="branchKind" defaultValue={defaultBranchKind}>
          {Object.entries(messages.branchKinds).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </Label>
      {parentBranchName ? (
        <p className="parent-hint">{messages.parentBranch(parentBranchName)}</p>
      ) : null}
    </>
  );
}

function renderTaskFields() {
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
