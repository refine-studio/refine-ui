import type { Meta, StoryObj } from '@storybook/react-vite';

import { Input } from '../input/input';
import { Field, FieldDescription, FieldError, FieldLabel } from './field';

const meta = {
  args: {
    disabled: false,
    invalid: false,
    required: true,
  },
  component: Field,
  decorators: [
    (Story) => {
      return (
        <div className="w-80">
          <Story />
        </div>
      );
    },
  ],
  parameters: {
    docs: {
      description: {
        component: [
          'Groups a label, a control, a description and an error, and wires their ids and ARIA state together. It connects Input, Textarea, Select, Checkbox, Radio Group, Switch and Slider. [Combobox](?path=/docs/components-combobox--docs) does not read it, so give that one its own `aria-label`.',
          '',
          '`Field` shows the state you pass and does not validate. The form owns these rules:',
          '',
          '- **Focus**: set `autoFocus` on the first control when the form is the main purpose of the page. Keep the controls in reading order, because Tab follows the markup.',
          '- **On submit**: check every field, show one `FieldError` per problem, and scroll a long form to the first one.',
          '- **On blur**: check a field the person has filled in. Leave an untouched field alone.',
          '- **Errors stay** until the value is right. The text can change while the person types.',
          '- **Submit stays enabled**, so a click shows what is missing. The one exception is the Next button of a multi-step form, which waits for the required fields of its step.',
          '- **Confirm only what cannot be undone**, with an [Alert Dialog](?path=/docs/components-alert-dialog--docs).',
          '',
          '[Tenant Form](?path=/docs/widgets-tenant-form--docs) shows a whole form that validates on submit.',
        ].join('\n'),
      },
    },
  },
  render: (args) => {
    return (
      <Field {...args}>
        <FieldLabel>Customer name</FieldLabel>
        <Input placeholder="Acme Motors GmbH" />
        <FieldDescription>Shown in the tenant switcher and invoices.</FieldDescription>
      </Field>
    );
  },
  title: 'Components/Field',
} satisfies Meta<typeof Field>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const WithError: Story = {
  render: (args) => {
    return (
      <Field {...args}>
        <FieldLabel>Support e-mail</FieldLabel>
        <Input defaultValue="support@acme" type="email" />
        <FieldDescription>Members reach this address from the help page.</FieldDescription>
        <FieldError>Enter a full e-mail address, such as support@acme.example.</FieldError>
      </Field>
    );
  },
};

export const Optional: Story = {
  args: {
    required: false,
  },
  render: (args) => {
    return (
      <Field {...args}>
        <FieldLabel optional>Jira project key</FieldLabel>
        <Input placeholder="HAP" />
      </Field>
    );
  },
};
