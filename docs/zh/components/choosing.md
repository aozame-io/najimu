# 选择（Choosing）

该用哪一个，取决于选项的数量以及选择何时生效：

- 开或关，立即生效：`Switch`
- 开或关，随表单发送：`type="checkbox"` 的 `Choice`
- 2 到 5 项中选一项，立即生效：`SegmentedControl`
- 最多约 7 项中选一项或多项，在表单中：`Choices` 和 `Choice`
- 最多约 15 项中选一项，纯文本：`Select`
- 选一项，带图标或第二行：`RichSelect`；如果列表要始终展开，用 `ListBox`
- 从包含其他项的项中选一项：`TreeSelect`
- 很多项中选一项：`ComboBox`
- 很多项中选多项：`MultiSelect`
- 大致的值即可：`Slider`、`RangeSlider`
- 颜色：`ColorPicker`，或放在 `ColorGroup` 里的部件（[颜色](./colors.md)）

如果两个都合适，请选更朴素的那个。每个人都知道 `Select` 怎么用，手机也会为它显示自己的列表。

## 开或关（Switch） {#on-or-off}

```tsx file=src/Settings.tsx live
import { Stack, Switch } from '@najimu/ui/react';
import { useState } from 'react';

export default function Settings() {
  const [mail, setMail] = useState(true);
  return (
    <Stack>
      <Switch checked={mail} onChange={setMail}>
        Email me about new orders
      </Switch>
      <Switch disabled={!mail}>Also at the weekend</Switch>
    </Stack>
  );
}
```

如果更改会立即保存，而保存需要时间，请传入 `busy`。滑块上会有圆环转动，结束之前按下不起作用。与 `disabled` 不同，开关会保留焦点。

<!-- props: Switch -->

## 单选按钮和复选框（Checkbox、Radio、Choice） {#radio-buttons-and-checkboxes}

`Checkbox` 和 `Radio` 是其中一项，`Choices` 把它们放在一起。用 `type` 指定种类的 `Choice` 与它们相同。整组的名称用 [`Fieldset`](../forms.md#several-controls-one-question) 提供。

```tsx file=src/Toppings.tsx live
import { Checkbox, Choices, Fieldset, Radio, Stack } from '@najimu/ui/react';
import { useState } from 'react';

const TOPPINGS = ['Cheese', 'Mushrooms', 'Olives'];
const SIZES = ['Small', 'Large'];

export default function Toppings() {
  const [chosen, setChosen] = useState(['Cheese']);
  return (
    <Stack>
      <Fieldset legend="Toppings">
        <Choices inline>
          {TOPPINGS.map((name) => (
            <Checkbox
              key={name}
              name="topping"
              value={name}
              checked={chosen.includes(name)}
              onChange={(on) =>
                setChosen((all) => (on ? [...all, name] : all.filter((other) => other !== name)))
              }
            >
              {name}
            </Checkbox>
          ))}
        </Choices>
      </Fieldset>
      <Fieldset legend="Size">
        <Choices inline>
          {SIZES.map((name) => (
            <Radio key={name} name="size" value={name} defaultChecked={name === 'Small'}>
              {name}
            </Radio>
          ))}
        </Choices>
      </Fieldset>
    </Stack>
  );
}
```

<!-- props: Choice Checkbox Radio Choices -->

## 卡片形式的选项（ChoiceCard） {#choices-as-cards}

`ChoiceCard` 是卡片形式的单选按钮或复选框，用于数量不多、每个都需要一行说明的选择。整张卡片都可以点击，按键与其中的控件相同。

```tsx file=src/Plans.tsx live
import { ChoiceCard, Choices, Fieldset } from '@najimu/ui/react';
import { useState } from 'react';

const PLANS = [
  { id: 'free', title: 'Free', more: 'Three projects, one member.' },
  { id: 'team', title: 'Team', more: 'Any number of projects, ten members.' },
];

export default function Plans() {
  const [plan, setPlan] = useState('team');
  return (
    <Fieldset legend="Plan">
      <Choices inline>
        {PLANS.map(({ id, title, more }) => (
          <ChoiceCard
            key={id}
            type="radio"
            name="plan"
            value={id}
            title={title}
            checked={plan === id}
            onChange={() => setPlan(id)}
          >
            {more}
          </ChoiceCard>
        ))}
      </Choices>
    </Fieldset>
  );
}
```

<!-- props: ChoiceCard -->

## 几项中选一项（SegmentedControl） {#one-of-a-few}

```tsx file=src/Period.tsx live
import { SegmentedControl } from '@najimu/ui/react';
import { useState } from 'react';

const PERIODS = [
  { id: 'day', title: 'Day' },
  { id: 'week', title: 'Week' },
  { id: 'month', title: 'Month' },
] as const;

export default function Period() {
  const [period, setPeriod] = useState<(typeof PERIODS)[number]['id']>('week');
  return <SegmentedControl label="Period" items={PERIODS} value={period} onChange={setPeriod} />;
}
```

要切换页面的视图，请使用 [`Tabs`](./navigation.md#views-of-one-page)。

<!-- props: SegmentedControl -->

## 从列表中选一项（Select、RichSelect） {#one-out-of-a-list}

`Select` 与 HTML 一样接受 `<option>`。`RichSelect` 接受项目数据，可以带图标、第二行和分组。

```tsx file=src/Plan.tsx live=320
import { FormField, RichSelect, Select, Stack, type ListItem } from '@najimu/ui/react';
import { useState } from 'react';

const PLANS: ListItem[] = [
  { id: 'free', title: 'Free', description: 'For one person' },
  { id: 'team', title: 'Team', description: 'Up to 20 people' },
  { id: 'company', title: 'Company', description: 'With single sign-on' },
];

export default function Plan() {
  const [plan, setPlan] = useState<string>();
  return (
    <Stack>
      <FormField label="Country">
        {(control) => (
          <Select {...control} name="country" defaultValue="jp">
            <option value="ca">Canada</option>
            <option value="jp">Japan</option>
            <option value="us">United States</option>
          </Select>
        )}
      </FormField>
      <FormField label="Plan">
        {(control) => (
          <RichSelect
            {...control}
            items={PLANS}
            value={plan}
            onChange={setPlan}
            placeholder="Choose one"
            name="plan"
          />
        )}
      </FormField>
    </Stack>
  );
}
```

<!-- props: Select RichSelect ListItem -->

## 从树中选一项（TreeSelect） {#one-out-of-a-tree}

`TreeSelect` 是一个会打开树的输入框：例如要把文件移到的文件夹，或包含子分类的分类。通往已选项的路径是展开的，按键与 [`Tree`](./data.md#folders) 相同。加上 `leavesOnly` 后，包含其他项的项只会展开和收起。

```tsx file=src/MoveTo.tsx live
import { FolderIcon } from '@najimu/icons/react';
import { FormField, TreeSelect, type TreeItem } from '@najimu/ui/react';
import { useState } from 'react';

const FOLDERS: TreeItem[] = [
  {
    id: 'docs',
    title: 'Docs',
    icon: <FolderIcon />,
    children: [
      { id: 'guide', title: 'Guide', icon: <FolderIcon />, children: [] },
      { id: 'drafts', title: 'Drafts', icon: <FolderIcon />, children: [] },
    ],
  },
  { id: 'pictures', title: 'Pictures', icon: <FolderIcon />, children: [] },
];

export default function MoveTo() {
  const [folder, setFolder] = useState<string | undefined>('guide');
  return (
    <FormField label="Move to">
      {(field) => (
        <TreeSelect
          {...field}
          items={FOLDERS}
          value={folder}
          onChange={setFolder}
          placeholder="Choose a folder"
        />
      )}
    </FormField>
  );
}
```

文件夹也可以在打开时才获取内容，[做法与 `Tree` 相同](./data.md#folders-that-are-fetched-when-they-are-opened)：使用 `onExpand`、`onRetryItem`，以及项目的 `loading` 和 `error`。

<!-- props: TreeSelect -->

## 始终展开的列表（ListBox） {#a-list-that-is-always-open}

```tsx file=src/Views.tsx live
import { FileTextIcon, GridIcon, MapPinIcon } from '@najimu/icons/react';
import { ListBox, type ListItem } from '@najimu/ui/react';
import { useState } from 'react';

const VIEWS: ListItem[] = [
  { id: 'list', title: 'List', icon: <FileTextIcon />, description: 'One below the other' },
  { id: 'grid', title: 'Grid', icon: <GridIcon />, description: 'With pictures' },
  { id: 'map', title: 'Map', icon: <MapPinIcon />, description: 'Where they are', disabled: true },
];

export default function Views() {
  const [selected, setSelected] = useState(['list']);
  return <ListBox label="View" items={VIEWS} value={selected} onChange={setSelected} />;
}
```

<!-- props: ListBox -->

## 输入查找（ComboBox、MultiSelect） {#find-by-typing}

`ComboBox` 查找一项，`MultiSelect` 查找多项。它们不区分全角和半角、大写和小写，并会等待中文或日文输入法完成转换。

```tsx file=src/Countries.tsx live=380
import { ComboBox, FormField, MultiSelect, Stack, type ListItem } from '@najimu/ui/react';
import { useState } from 'react';

const COUNTRIES: ListItem[] = [
  { id: 'br', title: 'Brazil' },
  { id: 'ca', title: 'Canada' },
  { id: 'fr', title: 'France' },
  { id: 'jp', title: 'Japan', keywords: 'Nippon 日本' },
  { id: 'ke', title: 'Kenya' },
  { id: 'us', title: 'United States', keywords: 'America USA' },
];

const texts = {
  items: COUNTRIES,
  placeholder: 'Type to find',
};

export default function Countries() {
  const [home, setHome] = useState<ListItem>();
  const [visited, setVisited] = useState<ListItem[]>([]);
  return (
    <Stack>
      <FormField label="Home">
        {(control) => <ComboBox {...control} {...texts} value={home} onChange={setHome} />}
      </FormField>
      <FormField label="Visited">
        {(control) => <MultiSelect {...control} {...texts} value={visited} onChange={setVisited} />}
      </FormField>
    </Stack>
  );
}
```

`MultiSelect` 的列表会保持打开，方便继续选择；在焦点离开输入框之前，它会遮住下方的内容。在较小的 [`Dialog`](./overlays.md) 中，请改为在 `SearchField` 下方放一个带 `multiple` 的
[`ListBox`](#a-list-that-is-always-open)，这样按钮始终可见。

只能选择列表中的内容。焦点离开输入框后，其他文字会消失。要自由输入，请使用 `TextField`；要添加新项目，请使用 [`onCreate`](#words-that-are-not-in-the-list-yet)。

如果列表在服务器上，就在服务器上搜索：每次变化时 `onSearch` 会给出输入的文字，`items` 接受你找到的内容，`loading` 表示仍在查找。请求服务器之前请稍等片刻，并忽略来得太晚的结果。搜索失败时，把给用户看的句子交给 `error`，把重新搜索的方法交给 `onRetry`：列表会显示这两者，按 Enter 也可以重试。详见[反馈](./feedback.md#loading-and-failing-inside-a-component)。

```tsx file=src/PersonField.tsx
import { ComboBox, FormField, type ListItem } from '@najimu/ui/react';
import { useEffect, useState } from 'react';

export function PersonField({ find }: { find: (text: string) => Promise<ListItem[]> }) {
  const [person, setPerson] = useState<ListItem>();
  const [text, setText] = useState('');
  const [found, setFound] = useState<{ text: string; items: ListItem[] }>({ text: '', items: [] });

  useEffect(() => {
    let isLate = false;
    const timer = setTimeout(async () => {
      const items = await find(text);
      if (!isLate) setFound({ text, items });
    }, 200);
    return () => {
      isLate = true;
      clearTimeout(timer);
    };
  }, [find, text]);

  return (
    <FormField label="Person">
      {(control) => (
        <ComboBox
          {...control}
          items={found.items}
          onSearch={setText}
          loading={found.text === text ? undefined : 'Searching…'}
          value={person}
          onChange={setPerson}
        />
      )}
    </FormField>
  );
}
```

请传入在多次渲染之间保持不变的 `find`，例如组件外部的函数。

### 列表中还没有的内容 {#words-that-are-not-in-the-list-yet}

传入 `onCreate` 后，用户可以添加自己的内容，例如标签。列表末尾会出现“添加“travel””，按 Enter 也可以添加。返回新的项目，它就会被选中。
用 `max` 指定最多可选的数量。

```tsx file=src/TagField.tsx live
import { FormField, MultiSelect, type ListItem } from '@najimu/ui/react';
import { useState } from 'react';

const TAGS: ListItem[] = [
  { id: 'design', title: 'Design' },
  { id: 'research', title: 'Research' },
  { id: 'writing', title: 'Writing' },
];

export default function TagField() {
  const [tags, setTags] = useState<ListItem[]>(TAGS.slice(0, 1));
  return (
    <FormField label="Tags" hint="Up to 5">
      {(control) => (
        <MultiSelect
          {...control}
          items={TAGS}
          value={tags}
          onChange={setTags}
          onCreate={(text) => ({ id: text.toLowerCase(), title: text })}
          max={5}
        />
      )}
    </FormField>
  );
}
```

- 列表中已有的内容，即使写法不同（`DESIGN`），也会直接选中，不会重复创建
- 如果由服务器决定 `id`，则不返回任何内容，先保存，再自行把新项目放入 `value`
- 显示 `loading` 或 `error` 时不能添加：正在查找的可能正是它

<!-- props: ComboBox MultiSelect -->

## 滑块 {#sliders}

```tsx file=src/Budget.tsx live
import { RangeSlider, Slider, Stack } from '@najimu/ui/react';
import { useState } from 'react';

export default function Budget() {
  const [volume, setVolume] = useState(40);
  const [price, setPrice] = useState<[number, number]>([20, 80]);
  return (
    <Stack>
      <Slider
        aria-label="Volume"
        value={volume}
        onChange={setVolume}
        format={(value) => `${value}%`}
      />
      <RangeSlider
        label="Price"
        value={price}
        onChange={setPrice}
        step={5}
        format={(value) => `$${value}`}
      />
    </Stack>
  );
}
```

需要精确数字时，请使用 [`NumberField`](./text-fields.md)。

<!-- props: Slider RangeSlider -->

## 评分 {#a-rating}

`Rating` 是用星星打分的组件。每颗星都是一个单选按钮，所以可以用方向键更改，表单会以 `name` 提交它。加上 `readOnly` 后只显示别人给出的评分，
3.5 这样的值也会原样画出。请在星星旁边写上数字。

```tsx file=src/Review.tsx live
import { Rating, Stack } from '@najimu/ui/react';
import { useState } from 'react';

export default function Review() {
  const [stars, setStars] = useState(4);
  return (
    <Stack>
      <Rating label="Your rating" value={stars} onChange={setStars} />
      <Stack row gap="s">
        <Rating label="Average rating" value={3.5} readOnly /> 3.5 (128)
      </Stack>
    </Stack>
  );
}
```

<!-- props: Rating -->

<!-- translated from: 24e74a6b3768 -->
