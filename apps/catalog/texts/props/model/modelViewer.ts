/** The descriptions of the props in modelViewer of model. */
export default {
  'Comments on the model, which the app keeps: the threads, and what to do with a new one, a reply and the rest. Left out, there is nothing about comments in the viewer.':
    {
      ja: 'モデルへのコメント。アプリが保存しているスレッドと、新しいコメントや返信などを受け取る関数を渡します。省くと、コメントの機能は何も出ません。',
      zh: '对模型的评论，由应用保存：传入讨论串，以及处理新评论、回复等操作的函数。省略时，查看器中不会出现任何评论功能。',
    },
  'A locale for the words and the numbers, such as `ja`. Left out, that of `UiProvider`, then of the page.':
    {
      ja: '言葉と数字のロケール（`ja` など）。省くと `UiProvider` のロケール、それも無ければページのロケール。',
      zh: '文字和数字使用的语言区域，例如 `ja`。省略时用 `UiProvider` 的，其次用页面的。',
    },
  'The model: its address, or its bytes (`Uint8Array`, `ArrayBuffer`, `Blob`). Keep the same object while the file is the same.':
    {
      ja: 'モデルのアドレスか、バイト列（`Uint8Array`、`ArrayBuffer`、`Blob`）。ファイルが同じあいだは同じオブジェクトを渡してください。',
      zh: '模型的地址或字节（`Uint8Array`、`ArrayBuffer`、`Blob`）。文件不变时请保持同一个对象。',
    },
  'What the model shows, in a few words: a screen reader says it in place of the picture.': {
    ja: '何のモデルかを短く書いたもの。読み上げソフトが絵の代わりに読みます。',
    zh: '用几个词说明模型是什么：读屏软件会读出它来代替图像。',
  },
  'Where the model is seen from: a name, or a camera of your own. When it changes, the viewer goes there. Left out, `corner`, and `front` for the person in a VRM.':
    {
      ja: 'モデルを見る向き。向きの名前か、自分で決めたカメラを渡します。変わると、ビューアーはそこへ移ります。省くと `corner` で、VRM の人物なら `front`。',
      zh: '从哪里看模型：视角的名称，或自定义的相机。改变时查看器会转到那里。省略时为 `corner`，VRM 中的人物则为 `front`。',
    },
  "Brings the person in a VRM to life: `() => import('@pixiv/three-vrm')`, which the app installs. It is called when a VRM is opened. Left out, the person is shown standing as in the file.":
    {
      ja: "VRM の人物を動かすもの。アプリがインストールした `@pixiv/three-vrm` を `() => import('@pixiv/three-vrm')` で渡します。VRM を開くときに呼ばれます。省くと、人物はファイルにある姿勢のまま立ちます。",
      zh: "让 VRM 中的人物动起来：`() => import('@pixiv/three-vrm')`，由应用安装。打开 VRM 时调用。省略时，人物保持文件中的姿势站立。",
    },
  'Which way is up in the file, for a model that lies on its side. Left out, `z` for STL and 3MF and `y` for the others.':
    {
      ja: 'ファイルの中でどちらが上か。モデルが横倒しになるときに使います。省くと STL と 3MF は `z`、ほかは `y`。',
      zh: '文件中哪个方向朝上，用于横躺着的模型。省略时，STL 和 3MF 为 `z`，其他为 `y`。',
    },
  "The address of a folder with a copy of three.js's `draco/`, for a glTF that is compressed with Draco.":
    {
      ja: 'three.js の `draco/` のコピーを置いたフォルダのアドレス。Draco で圧縮した glTF に使います。',
      zh: '存放 three.js 的 `draco/` 副本的文件夹地址，用于以 Draco 压缩的 glTF。',
    },
  'The model is there: its size, how many triangles it has, its animations.': {
    ja: 'モデルを読み込めたときに、大きさ、三角形の数、アニメーションを渡して呼ばれます。',
    zh: '模型已加载：告知它的尺寸、三角形数量和动画。',
  },
  'The model could not be shown. `error.kind` says why: `missing`, `network`, `invalid`, `parts`…':
    {
      ja: 'モデルを表示できなかったときに呼ばれます。理由は `error.kind` に入ります（`missing`、`network`、`invalid`、`parts` など）。',
      zh: '模型无法显示时调用。原因在 `error.kind` 中：`missing`、`network`、`invalid`、`parts` 等。',
    },
  'What reads and draws the model. Left out, three.js (`three`, which the app installs).': {
    ja: 'モデルを読んで描くもの。省くと three.js（アプリがインストールする `three`）。',
    zh: '读取并绘制模型的引擎。省略时为 three.js（由应用安装的 `three`）。',
  },
  "Words of your own in place of ours: `{ details: 'About it' }`.": {
    ja: "用意された言葉の代わりに使う言葉。例: `{ details: 'About it' }`",
    zh: "用自己的文字替换内置文字：`{ details: 'About it' }`。",
  },
};
