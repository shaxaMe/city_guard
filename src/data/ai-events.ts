import type { AIEventType, SeverityLevel } from '../types'

interface EventTemplate {
  type: AIEventType
  label: string
  icon: string
  defaultSeverity: SeverityLevel
  descriptions: string[]
}

export const EVENT_TEMPLATES: EventTemplate[] = [
  {
    type: 'fight_detected',
    label: 'Драка',
    icon: 'fight_detected',
    defaultSeverity: 'high',
    descriptions: [
      'Обнаружена драка. 3 участника. Агрессивное поведение.',
      'Физическое столкновение между группами лиц.',
      'Конфликт с применением физической силы. 2 участника.',
    ],
  },
  {
    type: 'crowd_anomaly',
    label: 'Аномалия толпы',
    icon: 'crowd_anomaly',
    defaultSeverity: 'medium',
    descriptions: [
      'Аномальное скопление людей. Плотность превышает норму.',
      'Нестандартное движение толпы. Возможная паника.',
      'Резкое рассеивание людей. Признаки тревоги.',
    ],
  },
  {
    type: 'abandoned_object',
    label: 'Брошенный предмет',
    icon: 'abandoned_object',
    defaultSeverity: 'medium',
    descriptions: [
      'Обнаружен брошенный предмет. Требует проверки.',
      'Оставленный объект без надзора > 10 мин.',
      'Подозрительный пакет обнаружен в людном месте.',
    ],
  },
  {
    type: 'unauthorized_gathering',
    label: 'Несанкц. собрание',
    icon: 'unauthorized_gathering',
    defaultSeverity: 'high',
    descriptions: [
      'Несанкционированное собрание. Более 15 человек.',
      'Массовое скопление без разрешения. Мониторинг активирован.',
    ],
  },
  {
    type: 'suspicious_vehicle',
    label: 'Подозр. ТС',
    icon: 'suspicious_vehicle',
    defaultSeverity: 'low',
    descriptions: [
      'Подозрительное ТС. Нарушение правил парковки в охраняемой зоне.',
      'Транспортное средство с закрытыми номерами обнаружено.',
    ],
  },
  {
    type: 'perimeter_breach',
    label: 'Прорыв периметра',
    icon: 'perimeter_breach',
    defaultSeverity: 'critical',
    descriptions: [
      'Нарушение периметра охраняемого объекта.',
      'Несанкционированное проникновение. Тревога!',
    ],
  },
]

export function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)]
}

export function generateEventId(): string {
  return `evt-${Date.now()}-${Math.floor(Math.random() * 1000)}`
}
