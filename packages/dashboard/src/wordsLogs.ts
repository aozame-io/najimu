/** What the logs, the traces, the alerts and the goals of a service say themselves. */
export type LogWords = {
  logToEnd: string;
  /** The name of the button beside a value: looks for lines with it. */
  logFind: (key: string, value: string) => string;
};

export type TraceWords = {
  traceSpan: string;
  /** For screen readers, after how long it took: `from 40ms`. */
  traceFrom: (start: string) => string;
  traceFailed: string;
};

export type AlertState = 'firing' | 'pending' | 'silenced' | 'resolved';

export type AlertWords = {
  alertState: Readonly<Record<AlertState, string>>;
};

export type GoalWords = {
  /** `Goal 99.9%, 30 days` */
  goalOf: (target: string, period: string) => string;
  goalLeft: (share: string) => string;
  goalSpent: string;
  goalBudget: string;
};

export type LogsWords = LogWords & TraceWords & AlertWords & GoalWords;

export const enLogs: LogWords = {
  logToEnd: 'To the newest',
  logFind: (key, value) => `Find ${key} ${value}`,
};

export const enTrace: TraceWords = {
  traceSpan: 'Span',
  traceFrom: (start) => `from ${start}`,
  traceFailed: 'failed',
};

export const enAlerts: AlertWords = {
  alertState: {
    firing: 'Firing',
    pending: 'Pending',
    silenced: 'Silenced',
    resolved: 'Resolved',
  },
};

export const enGoal: GoalWords = {
  goalOf: (target, period) => `Goal ${target}, ${period}`,
  goalLeft: (share) => `${share} of the error budget left`,
  goalSpent: 'The error budget is used up',
  goalBudget: 'Error budget',
};

export const jaLogs: LogsWords = {
  logToEnd: '最新へ',
  logFind: (key, value) => `${key} が ${value} のものを探す`,
  traceSpan: '処理',
  traceFrom: (start) => `${start} から`,
  traceFailed: '失敗',
  alertState: {
    firing: '発生中',
    pending: '確認中',
    silenced: '通知停止中',
    resolved: '解決済み',
  },
  goalOf: (target, period) => `目標 ${target}、${period}`,
  goalLeft: (share) => `エラーの許容量は残り ${share}`,
  goalSpent: 'エラーの許容量を使い切りました',
  goalBudget: 'エラーの許容量',
};

export const zhHansLogs: LogsWords = {
  logToEnd: '跳到最新',
  logFind: (key, value) => `查找 ${key} 为 ${value} 的内容`,
  traceSpan: '处理',
  traceFrom: (start) => `从 ${start} 起`,
  traceFailed: '失败',
  alertState: {
    firing: '触发中',
    pending: '待确认',
    silenced: '已静默',
    resolved: '已恢复',
  },
  goalOf: (target, period) => `目标 ${target}，${period}`,
  goalLeft: (share) => `错误预算剩余 ${share}`,
  goalSpent: '错误预算已用完',
  goalBudget: '错误预算',
};
