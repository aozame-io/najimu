---
layout: home
title: 用于 React、Preact 和 hono/jsx 的组件
hero:
  name: Najimu
  text: 用于 React、Preact 和 hono/jsx 的组件
  tagline: 80 多个面向日常 Web 应用的无障碍组件。不用导入 CSS，也不必配置打包工具。
  actions:
    - theme: brand
      text: 安装
      link: /zh/install
    - theme: alt
      text: 查看组件
      link: /zh/components/
    - theme: alt
      text: 打开示例应用
      link: /apps/?lang=zh
      target: _self
    - theme: alt
      text: 打开目录
      link: /catalog/
      target: _self
---

## 试一试 {#try-it}

```tsx file=src/Invite.tsx live
import { Badge, Button, Card, FormField, Heading, Stack, TextField } from '@najimu/ui/react';
import { useState } from 'react';

export default function Invite() {
  const [members, setMembers] = useState(['Aoi']);
  const [error, setError] = useState('');

  function invite(form: FormData) {
    const name = String(form.get('name')).trim();
    setError(name === '' ? 'Write a name.' : '');
    if (name !== '') setMembers((all) => [...all, name]);
  }

  return (
    <Card>
      <Stack>
        <Heading level={2}>Members</Heading>
        <Stack row gap="s">
          {members.map((name) => (
            <Badge key={name}>{name}</Badge>
          ))}
        </Stack>
        <form action={invite} noValidate>
          <Stack>
            <FormField label="Name" required="Required" error={error}>
              {(control) => <TextField {...control} name="name" />}
            </FormField>
            <Stack row>
              <Button type="submit" emphasis="strong">
                Invite
              </Button>
            </Stack>
          </Stack>
        </form>
      </Stack>
    </Card>
  );
}
```

在网站上，本指南的示例会直接在页面里运行，运行的正是下方的代码，并放在 `en-US` 的 `UiProvider` 中。请试试用键盘操作，也试试深色主题。

## 特点 {#what-you-get}

- **默认无障碍。** 名称、角色、焦点和按键都遵循 ARIA 模式。目标是 WCAG 2.2 AA。哪些已经测试、哪些还没有，请看[无障碍](./accessibility.md)
- **使用用户的语言。** 日期、数字和书写方向随国家或地区而变。组件自带英文、日文和简体中文的文字，也可以传入其他语言。请看[语言和地区](./languages.md)
- **外观由你决定。** 可以给 `UiProvider` 传入自己的颜色、圆角和字体，有浅色和深色两套；单个组件也可以设置 `size` 和 `accent`。请看[主题](./theming.md)。你的 CSS 始终优先于组件的 CSS
- **优先使用浏览器自身的功能。** 对话框、弹出框和折叠区都是浏览器自带的，其中一些在页面的 JavaScript 加载之前就能使用

## 接下来 {#next}

1. 在应用中[安装](./install.md)
2. 浏览[组件](./components/index.md)
3. 制作一个[表单](./forms.md)

在 [Najimu 目录](https://aozame-io.github.io/najimu/catalog/)中可以看到每个组件的每种状态。
想看完整的应用，请打开[示例应用](./samples.md)，每个外观都不同。

<!-- translated from: ef5d0e6630f4 -->
