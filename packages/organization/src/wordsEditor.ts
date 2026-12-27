/** The words of `OrgEditor` and `OrgSelect`. They are part of `Words` (./words.ts). */
export type EditorWords = {
  /** OrgSelect: in place of the name of somebody who is not in the organization any more. */
  notThere: string;
  /** OrgEditor */
  findPerson: string;
  addUnit: string;
  editUnit: string;
  removeUnit: string;
  unit: string;
  unitName: string;
  unitNameMissing: string;
  /** Which department another one is in. */
  unitInside: string;
  topLevel: string;
  /** For people who are in no department. */
  noUnit: string;
  jobTitle: string;
  addPeople: string;
  /** The field that they are chosen in. */
  peopleToAdd: string;
  editMember: (name: string) => string;
  nobodyInUnit: string;
  /** While there is no department at all. */
  noUnits: string;
  addToOrg: string;
  removeUnitTitle: (name: string) => string;
  removeUnitConfirm: string;
  /** What happens to what is in it. `parent`: the name of the department they go to, if there is one. */
  removeUnitHint: (parent: string | undefined) => string;
  /** Said when people went to another department, or were found: `Ben Okafor: Sales`. */
  isInUnit: (names: readonly string[], unit: string) => string;
};

export const enEditor: EditorWords = {
  notThere: 'No longer there',
  findPerson: 'Find a person',
  addUnit: 'Add department',
  editUnit: 'Edit department',
  removeUnit: 'Delete department',
  unit: 'Department',
  unitName: 'Name',
  unitNameMissing: 'Give the department a name.',
  unitInside: 'Inside',
  topLevel: 'Top level',
  noUnit: 'No department',
  jobTitle: 'Title',
  addPeople: 'Add people',
  peopleToAdd: 'People',
  editMember: (name) => `Edit ${name}`,
  nobodyInUnit: 'Nobody is directly in this department.',
  noUnits: 'No departments yet.',
  addToOrg: 'Add',
  removeUnitTitle: (name) => `Delete “${name}”?`,
  removeUnitConfirm: 'Delete',
  removeUnitHint: (parent) =>
    parent === undefined
      ? 'The departments in it move to the top level. Its people are in no department then.'
      : `Its people and the departments in it move to “${parent}”.`,
  isInUnit: (names, unit) => `${names.join(', ')}: ${unit}`,
};

export const jaEditor: EditorWords = {
  notThere: '今はありません',
  findPerson: '人を探す',
  addUnit: '部署を追加',
  editUnit: '部署を編集',
  removeUnit: '部署を削除',
  unit: '部署',
  unitName: '名前',
  unitNameMissing: '部署の名前を入れてください。',
  unitInside: '上の部署',
  topLevel: '一番上',
  noUnit: '所属なし',
  jobTitle: '役職',
  addPeople: '人を追加',
  peopleToAdd: '追加する人',
  editMember: (name) => `${name}を編集`,
  nobodyInUnit: 'この部署に直接所属する人はいません。',
  noUnits: 'まだ部署がありません。',
  addToOrg: '追加',
  removeUnitTitle: (name) => `「${name}」を削除しますか？`,
  removeUnitConfirm: '削除',
  removeUnitHint: (parent) =>
    parent === undefined
      ? '中の部署は一番上に移り、所属していた人は「所属なし」になります。'
      : `所属していた人と中の部署は「${parent}」に移ります。`,
  isInUnit: (names, unit) => `${names.join('、')}: ${unit}`,
};

export const zhHansEditor: EditorWords = {
  notThere: '已不存在',
  findPerson: '查找人员',
  addUnit: '添加部门',
  editUnit: '编辑部门',
  removeUnit: '删除部门',
  unit: '部门',
  unitName: '名称',
  unitNameMissing: '请输入部门名称。',
  unitInside: '上级部门',
  topLevel: '最上级',
  noUnit: '无部门',
  jobTitle: '职位',
  addPeople: '添加人员',
  peopleToAdd: '要添加的人员',
  editMember: (name) => `编辑${name}`,
  nobodyInUnit: '没有直接属于此部门的人员。',
  noUnits: '还没有部门。',
  addToOrg: '添加',
  removeUnitTitle: (name) => `要删除“${name}”吗？`,
  removeUnitConfirm: '删除',
  removeUnitHint: (parent) =>
    parent === undefined
      ? '其下级部门将移到最上级，原有人员将没有部门。'
      : `原有人员和下级部门将移到“${parent}”。`,
  isInUnit: (names, unit) => `${names.join('、')}：${unit}`,
};
