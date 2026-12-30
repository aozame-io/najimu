# 文本和数字（Text and numbers）

除 `@najimu/ui` 外，本页的代码还需要 `@najimu/files`。请看[软件包](../install.md#packages)。

这些组件都接受 `<input>` 或 `<textarea>` 的属性，并放在 [`FormField`](../forms.md) 中，由它提供标签。

```tsx file=src/Fields.tsx live
import {
  CodeField,
  FormField,
  NumberField,
  PasswordField,
  SearchField,
  Stack,
  TextArea,
  TextField,
} from '@najimu/ui/react';

export default function Fields() {
  return (
    <Stack>
      <FormField label="Name">
        {(control) => <TextField {...control} name="name" autoComplete="name" />}
      </FormField>
      <FormField label="Message" hint="A few lines are enough.">
        {(control) => <TextArea {...control} name="message" rows={4} />}
      </FormField>
      <FormField label="Guests">
        {(control) => <NumberField {...control} name="guests" min={1} max={8} defaultValue={2} />}
      </FormField>
      <FormField label="Search the orders">
        {(control) => <SearchField {...control} name="search" />}
      </FormField>
      <FormField label="Password">
        {(control) => (
          <PasswordField {...control} name="password" autoComplete="current-password" />
        )}
      </FormField>
      <FormField label="Code from the email">
        {(control) => <CodeField {...control} name="code" />}
      </FormField>
    </Stack>
  );
}
```

- `TextField`：单行文本。把 `type` 设为 `email`、`url` 或 `tel`，手机会显示合适的键盘
- `TextArea`：多行文本。加上 `code` 会使用等宽字体
- `NumberField`：数量。不要用于电话号码、邮政编码这类由数字组成的名称，它们应使用带有 `inputMode="numeric"` 的 `TextField`
- `SearchField`：按 Escape 清空
- `PasswordField`：有一个按钮可以显示输入的内容。请设置 `autoComplete`，让密码管理器知道该做什么
- `CodeField`：来自邮件或短信的数字验证码。只有一个输入框，所以可以粘贴和自动填充
- `PasswordStrength`：输入时显示新密码的强度，放在 `PasswordField` 下方。参见
  [新密码](../screens/sign-in.md#a-new-password)

凡是浏览器可能知道答案的地方，都请设置 `autoComplete`，如 `name`、`email`、`street-address`。这样可以减少输入，WCAG 也有此要求。

<!-- props: TextField TextArea NumberField SearchField PasswordField CodeField -->

## 输入框里的图标或单位 {#an-icon-or-a-unit-in-the-field}

`TextField` 的 `before` 和 `after` 可以在输入框里放图标、单位或几个字符。点击它们也会让输入框获得焦点。

```tsx file=src/Parcel.tsx live
import { MailIcon } from '@najimu/icons/react';
import { FormField, Stack, TextField } from '@najimu/ui/react';

export default function Parcel() {
  return (
    <Stack>
      <FormField label="Mail address">
        {(control) => <TextField {...control} name="mail" type="email" before={<MailIcon />} />}
      </FormField>
      <FormField label="Weight (kg)">
        {(control) => <TextField {...control} name="weight" inputMode="decimal" after="kg" />}
      </FormField>
      <FormField label="Site">
        {(control) => <TextField {...control} name="site" before="https://" />}
      </FormField>
    </Stack>
  );
}
```

屏幕阅读器不会把它们和输入框的名称一起读出，所以标签里也要写上单位。`after` 里还可以放一个小按钮，点击时只有按钮起作用。

## 就地修改的文字（InlineEdit） {#text-that-is-changed-where-it-stands}

`InlineEdit` 显示会变成输入框的文字，例如页面的标题或行里的名称。点击或按 Enter 开始编辑。按 Enter 或焦点离开输入框时保存，按 Escape 恢复原来的文字。

```tsx file=src/Heading.tsx live
import { Heading, InlineEdit } from '@najimu/ui/react';
import { useState } from 'react';

export default function PageTitle() {
  const [title, setTitle] = useState('Quarterly report');
  return (
    <Heading level={2}>
      <InlineEdit label="Title" value={title} onSave={setTitle} placeholder="Add a title" />
    </Heading>
  );
}
```

`onSave` 会收到新的文字，没有改动时不会调用。它需要浏览器里的 JavaScript，所以在仅由 hono 在服务器上渲染的页面里，请使用表单中的 `TextField`。

把文字发送到服务器期间，请传入 `busy`：新的文字会立即显示，在收到回应之前不能修改。传入 `error` 后会重新显示 `value`，旁边显示这句话；再次开始编辑时，
输入框里是没有保存成功的文字。

<!-- props: InlineEdit -->

## 文件 {#files}

`FileField` 是浏览器自带的文件输入框。`DropZone` 是可以放入文件的较大区域，其中也有浏览器的按钮，供不使用拖放的人使用。

```tsx file=src/Pictures.tsx live
import { DropZone } from '@najimu/files/react';
import { Notice, Stack } from '@najimu/ui/react';
import { useState } from 'react';

export default function Pictures() {
  const [files, setFiles] = useState<File[]>([]);
  const [refused, setRefused] = useState<File[]>([]);
  return (
    <Stack>
      <DropZone
        title="Drop pictures here, or choose them"
        hint="PNG or JPEG"
        accept="image/png,image/jpeg"
        multiple
        onFiles={(added) => {
          setFiles((all) => [...all, ...added]);
          setRefused([]);
        }}
        onRefuse={setRefused}
      />
      {refused.length > 0 ? (
        <Notice tone="warning">
          Not a PNG or JPEG: {refused.map(({ name }) => name).join(', ')}
        </Notice>
      ) : null}
      {files.length > 0 ? <span>{files.map(({ name }) => name).join(', ')}</span> : null}
    </Stack>
  );
}
```

浏览器根据文件名判断类型，所以请在服务器上检查内容。

`maxFileSize` 和 `maxFiles` 可以拒绝过大和过多的文件。`onRefuse` 会收到每个文件的原因（`type`、`size` 或 `count`），便于告知用户如何处理。

```tsx nocheck
<DropZone
  title="Drop pictures here, or choose them"
  accept="image/*"
  multiple
  maxFileSize={5_000_000}
  maxFiles={10 - files.length}
  onFiles={add}
  onRefuse={(_, refused) =>
    setTooLarge(refused.filter(({ reason }) => reason === 'size').map(({ file }) => file.name))
  }
/>
```

```tsx file=src/Resume.tsx live
import { FileField, FormField } from '@najimu/ui/react';
import { useState } from 'react';

export default function Resume() {
  const [name, setName] = useState('');
  return (
    <FormField label="Resume" hint={name === '' ? 'A PDF' : `You chose ${name}`}>
      {(control) => (
        <FileField
          {...control}
          accept=".pdf"
          onChange={(e) => setName(e.currentTarget.files?.[0]?.name ?? '')}
        />
      )}
    </FormField>
  );
}
```

<!-- props: DropZone FileField RefusedFile -->

### 选择文件的按钮（FileButton） {#a-button-that-asks-for-files}

`FileButton` 是打开文件选择窗口的 `Button`，用于工具栏或放在其他按钮旁边。它把文件交给 `onFiles`，自己不保留，因此不适合用来提交文件的表单，那时请使用 `FileField`。

```tsx file=src/AddPictures.tsx live
import { FileButton, Stack } from '@najimu/ui/react';
import { useState } from 'react';

export default function AddPictures() {
  const [names, setNames] = useState<string[]>([]);
  return (
    <Stack>
      <FileButton
        accept="image/*"
        multiple
        onFiles={(files) => setNames(files.map(({ name }) => name))}
      >
        Add pictures…
      </FileButton>
      {names.length > 0 ? <span>{names.join(', ')}</span> : null}
    </Stack>
  );
}
```

在窗口中也可能选到不符合 `accept` 的文件，它们会交给 `onRefuse`。没有选择文件就关闭窗口时，会调用 `onCancel`。

加上 `directory` 后可以选择整个文件夹，原来的位置见每个文件的 `webkitRelativePath`。`pickFiles` 可以从菜单的项目或快捷键打开同样的窗口：

```tsx nocheck
<MenuItem title="Open…" onClick={() => pickFiles({ accept: '.csv', onFiles })} />
```

iPhone 和 iPad 上无法选择系统不认识的扩展名的文件，例如自己应用专用的扩展名。这时 Najimu 会允许选择所有文件，不符合 `accept` 的交给 `onRefuse`。

<!-- props: FileButton PickFilesOptions -->

### 正在上传的文件（UploadList） {#files-on-their-way}

`UploadList` 显示选中的文件：每个文件上传了多少、哪些失败了，以及停止、重试和移除的按钮。它本身不发送任何内容，发送由你的代码完成，
并通过 `busy`、`progress`、`done` 和 `error` 告诉它状态。

```tsx file=src/Attachments.tsx live=330
import { DropZone, UploadList, type Upload } from '@najimu/files/react';
import { Stack } from '@najimu/ui/react';
import { useState } from 'react';

export default function Attachments() {
  const [items, setItems] = useState<Upload[]>([
    { id: 'plan', name: 'plan.pdf', detail: '2.4 MB', busy: true, progress: 0.4 },
    { id: 'photo', name: 'photo.png', error: 'The connection was lost.' },
    { id: 'budget', name: 'budget.xlsx', detail: '48 KB', done: true },
  ]);
  const remove = (gone: Upload) => setItems((all) => all.filter(({ id }) => id !== gone.id));
  const send = (again: Upload) =>
    setItems((all) =>
      all.map((item) =>
        item.id === again.id ? { id: item.id, name: item.name, busy: true } : item,
      ),
    );
  return (
    <Stack gap="l">
      <DropZone
        title="Drop files here, or choose them"
        multiple
        onFiles={(files) =>
          setItems((all) => [
            ...all,
            ...files.map(({ name }) => ({ id: crypto.randomUUID(), name, busy: true })),
          ])
        }
      />
      <UploadList
        label="Attachments"
        items={items}
        onCancel={remove}
        onRemove={remove}
        onRetry={send}
      />
    </Stack>
  );
}
```

- `progress` 的范围是 0 到 1。不知道大小时可以省略，这时会显示转动的圆环
- `done` 会给已到达的文件加上对勾。只是选中、还没有发送的文件不要传
- 已到达和失败的文件会向屏幕阅读器播报一次
- 其他文件正在上传时，仍然可以添加文件。如果不允许这样做，请给 `DropZone` 传入 `busy`：它不再接收文件，并保留焦点

<!-- props: UploadList Upload -->

<!-- translated from: 97db5e213106 -->
