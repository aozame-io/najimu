import type { Texts } from '../../shared/language';
import type { MachineId, State } from './machines';

type LogId = 'warm' | 'stopped' | 'cleaned' | 'shift';
type MonitorText = {
  title: string;
  heading: string;
  at: (time: string) => string;
  live: string;
  step: string;
  running: string;
  ofAll: (count: number) => string;
  output: string;
  perHour: string;
  power: string;
  powerText: (value: number, max: number) => string;
  alarms: string;
  alarmsHint: string;
  alarm: string;
  alarmText: (machine: string, temperature: string) => string;
  seen: string;
  chart: string;
  time: string;
  limit: string;
  table: string;
  machine: string;
  state: string;
  temperature: string;
  load: string;
  machines: Record<MachineId, string>;
  states: Record<State, string>;
  log: string;
  logs: Record<LogId, string>;
  made: string;
};

export const MONITOR_TEXTS: Texts<MonitorText> = {
  en: {
    title: 'plant-07',
    heading: 'Line overview',
    at: (time) => `As of ${time}`,
    live: 'Live',
    step: 'Next reading',
    running: 'Running',
    ofAll: (count) => `of ${String(count)} machines`,
    output: 'Output',
    perHour: 'pieces per hour, all machines',
    power: 'Power',
    powerText: (value, max) => `${String(value)} of ${String(max)} kW`,
    alarms: 'Alarms',
    alarmsHint: 'above their limit now',
    alarm: 'Above the limit',
    alarmText: (machine, temperature) => `${machine} is at ${temperature}.`,
    seen: 'Seen',
    chart: 'Temperature, last two hours',
    time: 'Time',
    limit: 'Limit of the kiln',
    table: 'Machines',
    machine: 'Machine',
    state: 'State',
    temperature: 'Temp.',
    load: 'Load',
    machines: {
      press: 'Press',
      mixer: 'Mixer',
      kiln: 'Kiln',
      packer: 'Packer',
      cooler: 'Cooler',
      belt: 'Belt',
    },
    states: { running: 'Running', warm: 'Too warm', stopped: 'Stopped' },
    log: 'Log',
    logs: {
      warm: 'Kiln went above 84 °C',
      stopped: 'Belt stopped for service',
      cleaned: 'Mixer cleaned',
      shift: 'Late shift started',
    },
    made: 'This is a sample. The plant and its numbers are made up.',
  },
  ja: {
    title: 'plant-07',
    heading: 'ラインの状況',
    at: (time) => `${time} 時点`,
    live: '自動更新',
    step: '次の値を読む',
    running: '稼働中',
    ofAll: (count) => `全 ${String(count)} 台のうち`,
    output: '生産数',
    perHour: '1 時間あたり、全機械の合計',
    power: '電力',
    powerText: (value, max) => `${String(max)} kW 中 ${String(value)} kW`,
    alarms: '警報',
    alarmsHint: 'いま上限を超えている台数',
    alarm: '上限を超えました',
    alarmText: (machine, temperature) => `${machine}が ${temperature} です。`,
    seen: '確認した',
    chart: '直近 2 時間の温度',
    time: '時刻',
    limit: '窯の上限',
    table: '機械',
    machine: '機械',
    state: '状態',
    temperature: '温度',
    load: '負荷',
    machines: {
      press: 'プレス機',
      mixer: '混合機',
      kiln: '窯',
      packer: '包装機',
      cooler: '冷却機',
      belt: 'コンベヤー',
    },
    states: { running: '稼働中', warm: '高温', stopped: '停止' },
    log: '記録',
    logs: {
      warm: '窯が 84 °C を超えました',
      stopped: 'コンベヤーを点検のため停止',
      cleaned: '混合機を清掃',
      shift: '遅番に交代',
    },
    made: 'これはサンプルです。工場も数字も架空のものです。',
  },
  zh: {
    title: 'plant-07',
    heading: '产线概况',
    at: (time) => `截至 ${time}`,
    live: '自动更新',
    step: '读取下一组数据',
    running: '运行中',
    ofAll: (count) => `共 ${String(count)} 台设备`,
    output: '产量',
    perHour: '每小时件数，全部设备合计',
    power: '功率',
    powerText: (value, max) => `${String(value)} / ${String(max)} kW`,
    alarms: '警报',
    alarmsHint: '当前超过上限的设备',
    alarm: '超过上限',
    alarmText: (machine, temperature) => `${machine}现在是 ${temperature}。`,
    seen: '已确认',
    chart: '最近两小时的温度',
    time: '时间',
    limit: '窑炉上限',
    table: '设备',
    machine: '设备',
    state: '状态',
    temperature: '温度',
    load: '负载',
    machines: {
      press: '压机',
      mixer: '搅拌机',
      kiln: '窑炉',
      packer: '包装机',
      cooler: '冷却机',
      belt: '传送带',
    },
    states: { running: '运行中', warm: '过热', stopped: '已停止' },
    log: '日志',
    logs: {
      warm: '窑炉超过 84 °C',
      stopped: '传送带停机检修',
      cleaned: '搅拌机已清洗',
      shift: '晚班开始',
    },
    made: '这是示例。工厂和数据都是虚构的。',
  },
};
