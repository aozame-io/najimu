# 表单

`FormField` 为控件提供标签、提示和错误信息，并把它们关联起来，让屏幕阅读器也能识别。它会向你的函数传入一个对象，请把它展开到控件上。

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

- `label` 必须始终存在。占位文字不能代替它，因为用户一输入它就消失了
- `required` 把控件标记为必填，并在标签后面用页面的语言说明。传入文字，如 `required="Needed"`，则使用你自己的说法
- `hint` 在出错之前说明该怎么填写
- `error` 说明哪里不对、该怎么办。显示期间，控件会被标记为无效

<!-- props: FormField -->

## 文字长度上限 {#how-long-a-text-may-be}

传入 `limit` 后，输入框下方会显示字符数，例如 `12 / 160`。它不会像 `maxLength` 那样截断粘贴的文字。过长的文字会保留，
输入框会提示过长，浏览器也不会提交表单。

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

- 计数方式与 `maxLength` 相同：一个字计 1，大多数表情符号计 2。服务器上也要用相同方式检查长度
- 屏幕阅读器会随输入框读出“最多 160 个字符”，过长时读出错误，不会在每次按键时读出字符数
- 加上 `grows` 的 `TextArea` 会随文字变高，从 `rows` 的高度到窗口的一半
- `limit` 适用于 `TextField` 和 `TextArea`。富文本编辑器没有可计数的纯文本值

## 检查并发送 {#check-and-send}

请在发送表单时检查，而不是每次按键时。在每个字段旁说明问题，并把焦点移到第一个需要修改的字段：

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

- `noValidate` 关闭浏览器的气泡提示，只显示你自己的文字
- `Button` 默认是 `type="button"`。发送表单的按钮需要写 `type="submit"`
- 在服务器上也要检查。打开页面的任何人都可以改动它

## 值 {#values}

表单可以发送的控件，用法都与 HTML 的输入框相同：

- **交给控件**：传入 `name` 和初始值 `defaultValue`，用 `FormData` 读取。重置表单会恢复初始值
- **自己保存值**：传入 `value`，并在 `onChange` 中更新它。不更新时，控件一直显示你的 `value`

`onChange` 得到的内容：

- **事件**（与 HTML 相同）：本身就是浏览器输入框的 `TextField`、`TextArea`、`Select`、`NumberField`、`SearchField`、`PasswordField`、`CodeField` 和 `FileField`。它们接受对应元素的属性
- **新的值**：其他所有控件，如 `Switch`、`Choice`、`Slider`、`ComboBox`、`SegmentedControl`、`ListBox`、`DatePicker`、`TimeSelect`

`Tabs`、`Tree`、`DataTable` 这类不是输入框、而是显示数据一部分的组件，接受 `selected` 并调用 `onSelect`。

监听文本框时，React 中可以用 `onChange` 或 `onInput`，Preact 和 hono/jsx 中请用 `onInput`。

要用 `FormData` 读取控件，请给它加上 `name`。列表类组件会发送所选项的 `id`，`MultiSelect` 为每一项发送一个条目，`DateRangePicker` 接受两个 `names`，例如 `['from', 'to']`。

没有 `name` 就什么都不发送。带有 `required` 的列表在没有选择时，会像空的文本框一样阻止表单发送。

`Choice` 和 `Switch` 用 `checked` 和 `defaultChecked` 代替 `value` 和 `defaultValue`。

## 一个问题，多个控件 {#several-controls-one-question}

`FormField` 只用于一个控件。对于单选按钮、复选框或一段范围的两端，整组的名称和每一项的名称同样重要。这就是 `Fieldset` 的作用：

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

## 与表单库一起使用 {#with-a-form-library}

只要能提供值、错误和通知变化的方法，任何库都可以使用。把错误传给 `FormField`，把值和处理函数传给控件。组件不会保存表单库必须知道的状态。使用 React Hook Form 时这样写。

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

- `TextField`、`TextArea`、`Select` 等浏览器自身的输入框可以用 `register`。它们的 `onChange` 收到的是事件
- `RichSelect`、`ComboBox`、`DatePicker` 等直接给出值的组件，放在 `Controller` 里
- `ref` 是获得焦点的元素，所以表单库可以跳到第一个出错的字段
- 焦点离开整个控件时才调用 `onBlur`，在控件内部移动时不调用
- `data-testid` 等 `data-…` 属性加在最外层的元素上

<!-- translated from: 6d9a797b8c49 -->
