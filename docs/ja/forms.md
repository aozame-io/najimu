# フォーム

`FormField` は、入力欄にラベル、説明、エラーを付けて、読み上げソフトにも分かるように結び付けます。子の関数にオブジェクトを
渡すので、それを入力欄に展開します。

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

- `label` は必ず付けます。プレースホルダーは打ち始めると消えるので、ラベルの代わりになりません
- `required` を付けると、入力欄が必須になり、ラベルの後ろにページの言語で「必須」と出ます。`required="Needed"` のように文字を渡すと、
  その言葉になります
- `hint` には、間違える前に読んでほしい書き方を書きます
- `error` には、何が違うのかと、どうすればよいのかを書きます。エラーが出ている間は、入力欄にも誤りの印が付きます

<!-- props: FormField -->

## 文字数の上限 {#how-long-a-text-may-be}

`limit` を渡すと、`12 / 160` のように、欄の下に文字数が出ます。`maxLength` のように、貼り付けた文を途中で切ることはありません。
長すぎる文はそのまま残し、長すぎることを欄が伝え、ブラウザーはフォームを送りません。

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

- 数え方は `maxLength` と同じです。文字は 1、絵文字の多くは 2 と数えます。サーバーでも、同じ数え方で長さを確かめてください
- 読み上げでは、欄と一緒に「160 文字まで」と読み、長すぎるとエラーを読みます。打つたびに文字数を読むことはありません
- `grows` を付けた `TextArea` は、中の文に合わせて `rows` の高さから画面の半分まで伸びます
- `limit` は `TextField` と `TextArea` のためのものです。書式付きの文を書くエディターには、数えられる文字だけの値がありません

## 確かめて送る {#check-and-send}

入力は、キーを打つたびではなく送るときに確かめます。欄ごとに何が違うかを書き、直してほしい最初の欄にフォーカスを移します。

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

- `noValidate` はブラウザーの吹き出しを止めるので、自分で書いた言葉だけが出ます
- `Button` は、何も書かなければ `type="button"` です。フォームを送るボタンには `type="submit"` を付けてください
- ページは開いた人が書き換えられるので、サーバーでも確かめてください

## 値の受け取り方 {#values}

フォームで送れる部品は、どれも HTML の入力欄と同じように使えます。

- **部品に任せる**: `name` と、はじめの値の `defaultValue` を渡して、`FormData` で読みます。フォームをリセットすると、はじめの値に戻ります
- **自分で値を持つ**: `value` を渡し、`onChange` で書き換えます。書き換えない間は、渡した `value` が出たままです

`onChange` に来るものは次のとおりです。

- **イベント**（HTML と同じ）: ブラウザーの入力欄そのものの `TextField`、`TextArea`、`Select`、`NumberField`、`SearchField`、`PasswordField`、`CodeField`、
  `FileField`。元の要素の属性を受け取ります
- **新しい値**: ほかの全部。`Switch`、`Choice`、`Slider`、`ComboBox`、`SegmentedControl`、`ListBox`、`DatePicker`、`TimeSelect` など

`Tabs`、`Tree`、`DataTable` のように、入力欄ではなくデータの一部を見せる部品は、`selected` を受け取って `onSelect` を呼びます。

文字の欄の入力は React なら `onChange` でも `onInput` でも受け取れます。Preact と hono/jsx では `onInput` を使ってください。

`FormData` で読むには、部品に `name` を付けます。一覧から選ぶ部品は選んだものの `id` を送ります。`MultiSelect` は選んだ数だけ送り、
`DateRangePicker` は `['from', 'to']` のように 2 つの `names` を受け取ります。

`name` が無ければ何も送りません。`required` を付けた一覧で何も選ばれていないと、空の文字の欄と同じようにフォームの送信が止まります。

`Choice` と `Switch` では、`value` と `defaultValue` の代わりに `checked` と `defaultChecked` を使います。

## 1 つの質問に、いくつもの欄 {#several-controls-one-question}

`FormField` は欄 1 つのためのものです。ラジオボタン、チェックボックス、期間の始まりと終わりでは、それぞれの名前と同じくらい、
まとまりの名前が大事です。そのために `Fieldset` があります。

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

## フォームのライブラリと使う {#with-a-form-library}

値、エラー、変更の通知を扱えるライブラリなら、どれとも組み合わせられます。エラーを `FormField` に、値とハンドラーを入力欄に
渡してください。部品は、ライブラリが知らないと困るような状態を持ちません。React Hook Form では次のように書きます。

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

- `TextField`、`TextArea`、`Select` など、ブラウザーの入力欄そのものには `register` を使えます。`onChange` はイベントを受け取ります
- `RichSelect`、`ComboBox`、`DatePicker` など、値そのものを渡す部品は `Controller` に入れます
- `ref` には、フォーカスが当たる要素が入ります。ライブラリは、エラーのある最初の欄へ移動できます
- `onBlur` は、フォーカスが部品の外へ出たときに呼ばれます。部品の中を移るだけでは呼ばれません
- `data-testid` などの `data-…` は、いちばん外側の要素に付きます

<!-- translated from: 6d9a797b8c49 -->
