# Forms

`FormField` gives a control its label, its hint and its error, and ties them together for screen readers. It
hands your function an object: spread that on the control.

```tsx file=src/Email.tsx live
import { FormField, TextField } from '@najimu/ui/react';

export default function Email() {
  return (
    <FormField label="Email" required hint="We only write about your order.">
      {(control) => <TextField {...control} type="email" name="email" autoComplete="email" />}
    </FormField>
  );
}
```

- `label` is always there. A placeholder does not replace it: it goes away when the user types
- `required` marks the control as required, and says so after the label in the language of the page. A text, `required="Needed"`, says it in
  your own words
- `hint` says what to write, before anything goes wrong
- `error` says what is wrong and what to do. While it is there, the control is marked as invalid

<!-- props: FormField -->

## How long a text may be

`limit` shows the count of the characters below the field: `12 / 160`. Nothing is cut off, as `maxLength` would do with a text
that is pasted. A text that is too long stays, the field says so, and the browser does not send the form.

```tsx file=src/About.tsx live
import { FormField, TextArea } from '@najimu/ui/react';

export default function About() {
  return (
    <FormField label="About you" hint="Everybody can read it." limit={160}>
      {(control) => <TextArea {...control} name="about" rows={2} grows />}
    </FormField>
  );
}
```

- It counts as `maxLength` does: a letter is 1, and most emoji are 2. Check the length on the server too, and count there in the same way
- Screen readers read `Up to 160 characters` with the field, and the error when it is too long. They do not read the count at each key
- `grows` makes a `TextArea` as high as its text, from `rows` up to half of the window
- `limit` is for a `TextField` and a `TextArea`. The editors for formatted text have no plain text to count

## Check and send

Check when the form is sent, not at every key. Say what is wrong at each field, and move the focus to
the first one that needs a change:

```tsx file=src/SignUp.tsx live
import {
  Button,
  Choice,
  Fieldset,
  FormField,
  Notice,
  PasswordField,
  Stack,
  TextField,
} from '@najimu/ui/react';
import { useRef, useState } from 'react';

type Errors = { email?: string; password?: string; terms?: string };

function check(form: FormData): Errors {
  const errors: Errors = {};
  if (!String(form.get('email')).includes('@')) errors.email = 'Write an address with an @.';
  if (String(form.get('password')).length < 8) errors.password = 'Use 8 characters or more.';
  if (form.get('terms') === null) errors.terms = 'Accept the terms to go on.';
  return errors;
}

export default function SignUp() {
  const form = useRef<HTMLFormElement>(null);
  const [errors, setErrors] = useState<Errors>({});
  const [accepted, setAccepted] = useState(false);
  const [done, setDone] = useState(false);

  function send() {
    if (form.current === null) return;
    const found = check(new FormData(form.current));
    setErrors(found);
    const [first] = Object.keys(found);
    setDone(first === undefined);
    if (first !== undefined) {
      form.current.querySelector<HTMLInputElement>(`[name="${first}"]`)?.focus();
    }
  }

  return (
    <form
      ref={form}
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        send();
      }}
    >
      <Stack>
        <FormField label="Email" required="Required" error={errors.email}>
          {(control) => <TextField {...control} type="email" name="email" autoComplete="email" />}
        </FormField>
        <FormField
          label="Password"
          required="Required"
          hint="8 characters or more"
          error={errors.password}
        >
          {(control) => <PasswordField {...control} name="password" autoComplete="new-password" />}
        </FormField>
        <Fieldset legend="Terms" error={errors.terms}>
          <Choice type="checkbox" name="terms" checked={accepted} onChange={setAccepted}>
            I accept the terms
          </Choice>
        </Fieldset>
        <Stack row>
          <Button type="submit" emphasis="strong">
            Create account
          </Button>
        </Stack>
        {done ? <Notice tone="success">Your account is ready.</Notice> : null}
      </Stack>
    </form>
  );
}
```

- `noValidate` turns off the bubbles of the browser, so that your own words show
- `Button` is `type="button"` unless you say otherwise. The one that sends the form needs `type="submit"`
- Check again on the server. The page can be changed by anyone who opens it

## Values

Every control that a form can send works as a field of HTML does:

- **Leave it alone**: give it a `name`, and `defaultValue` for what it begins with, and read a `FormData`. The reset of a form brings the
  beginning back
- **Hold the value yourself**: give it `value`, and set it in `onChange`. While you do not, the control keeps showing your `value`

What `onChange` gets:

- **The event**, as in HTML, from what is a field of the browser: `TextField`, `TextArea`, `Select`, `NumberField`, `SearchField`,
  `PasswordField`, `CodeField` and `FileField`. They take the attributes of the element they are
- **The new value** from all others: `Switch`, `Choice`, `Slider`, `ComboBox`, `SegmentedControl`, `ListBox`, `DatePicker`, `TimeSelect`

What is no field but shows a part of your data, such as `Tabs`, `Tree` and `DataTable`, takes `selected` and calls `onSelect`.

In React, listen to a text field with `onChange` or `onInput`. In Preact and hono/jsx use `onInput`.

To read a control from a `FormData`, give it a `name`. Lists send the `id` of what is chosen, `MultiSelect` one entry for each, and
`DateRangePicker` takes two `names`, such as `['from', 'to']`.

Without a `name` nothing is sent. With `required`, a list with nothing chosen stops the form as an empty text field does.

`Choice` and `Switch` have `checked` and `defaultChecked` in place of `value` and `defaultValue`.

## Several controls, one question

A `FormField` is for one control. For radio buttons, checkboxes, or the two ends of a range, the name of the
group matters as much as the name of each. That is what `Fieldset` is for:

```tsx file=src/Delivery.tsx live
import { Choice, Choices, Fieldset } from '@najimu/ui/react';
import { useState } from 'react';

const WAYS = [
  { id: 'post', title: 'By post, 2 to 3 days' },
  { id: 'shop', title: 'Pick up in the shop' },
];

export default function Delivery() {
  const [way, setWay] = useState('post');
  return (
    <Fieldset legend="Delivery" hint="You can change this until we send it.">
      <Choices>
        {WAYS.map(({ id, title }) => (
          <Choice
            key={id}
            type="radio"
            name="way"
            value={id}
            checked={way === id}
            onChange={() => setWay(id)}
          >
            {title}
          </Choice>
        ))}
      </Choices>
    </Fieldset>
  );
}
```

<!-- props: Fieldset -->

## With a form library

Anything that gives you a value, an error and a way to report a change fits. Pass its error to `FormField`, and
its value and handler to the control. The components keep no state that a library would have to know about.
With React Hook Form:

```tsx nocheck
import { Button, FormField, RichSelect, Stack, TextField } from '@najimu/ui/react';
import { Controller, useForm } from 'react-hook-form';

const PLANS = [
  { id: 'free', title: 'Free' },
  { id: 'team', title: 'Team' },
];

export default function Plan({ save }: { save: (to: { name: string; plan: string }) => void }) {
  const { register, control, handleSubmit, formState } = useForm({
    defaultValues: { name: '', plan: '' },
  });
  return (
    <form noValidate onSubmit={handleSubmit(save)}>
      <Stack>
        <FormField label="Name" error={formState.errors.name?.message}>
          {(given) => <TextField {...given} {...register('name', { required: 'Enter a name' })} />}
        </FormField>
        <Controller
          name="plan"
          control={control}
          rules={{ required: 'Choose a plan' }}
          render={({ field, fieldState }) => (
            <FormField label="Plan" error={fieldState.error?.message}>
              {(given) => <RichSelect {...given} {...field} items={PLANS} />}
            </FormField>
          )}
        />
        <Button type="submit">Save</Button>
      </Stack>
    </form>
  );
}
```

- `TextField`, `TextArea`, `Select` and the other fields of the browser take `register`. Their `onChange` gets the event
- `RichSelect`, `ComboBox`, `DatePicker` and the others that give you the value itself go in a `Controller`
- `ref` is the element that takes the focus, so the library can go to the first field with an error
- `onBlur` is called when the focus leaves the whole control, not on the way from one part of it to another
- `data-…`, such as `data-testid`, goes on the outer element
