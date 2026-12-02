import type { ScenarioConfig, ScenarioId } from '../types'

export const SCENARIO_ORDER: ScenarioId[] = [
  'intro',
  'system',
  'scenario_conflict',
  'scenario_missing',
  'scenario_vip',
  'scenario_detention',
  'conclusion',
]

export const SCENARIO_CONFIGS: Record<ScenarioId, ScenarioConfig> = {
  intro: {
    id: 'intro',
    titleRu: 'Введение',
    titleEn: 'Introduction',
    durationSeconds: 20,
    mapFlyTo: { center: [69.2401, 41.2995], zoom: 9, pitch: 40, bearing: -15, duration: 2500 },
    overlayType: null,
    overlayLat: null,
    overlayLon: null,
    narrativeLines: [
      'Общественная безопасность требует своевременного обнаружения происшествий.',
      'Наземным службам не всегда доступна полная картина происходящего.',
      'Воздушный мониторинг расширяет обзор и помогает быстрее оценить обстановку.',
    ],
    eventCardMock: null,
  },

  system: {
    id: 'system',
    titleRu: 'Как работает система',
    titleEn: 'How the System Works',
    durationSeconds: 25,
    mapFlyTo: { center: [63.5, 40.5], zoom: 5.5, pitch: 0, bearing: 0, duration: 2000 },
    overlayType: null,
    overlayLat: null,
    overlayLon: null,
    narrativeLines: [
      'DJI Dock 4 обеспечивает автоматизированный запуск беспилотника Matrice 5TD.',
      'Во время полёта дрон передаёт видеоизображение в ситуационный центр.',
      'AI анализирует изображение и отмечает признаки потенциальных происшествий.',
      'Оператор проверяет сигнал и передаёт информацию уполномоченным службам.',
    ],
    eventCardMock:null,
  },

  scenario_conflict: {
    id: 'scenario_conflict',
    titleRu: 'Сценарий 1: Обнаружение конфликтов',
    titleEn: 'Scenario 1: Conflict Detection',
    durationSeconds: 20,
    mapFlyTo: { center: [66.9597, 39.6542], zoom: 11, pitch: 45, bearing: 20, duration: 2500 },
    overlayType: 'conflict_zone',
    overlayLat: 39.654,
    overlayLon: 66.960,
    narrativeLines: [
      'Видеоаналитика выявила признаки потенциального нарушения общественного порядка.',
      'Оператор проверяет изображение и уточняет место события.',
      'Подтверждённая информация передаётся ближайшему подразделению.',
      'БПЛА продолжает обеспечивать общий обзор до прибытия наземной группы.',
    ],
    eventCardMock:null,
  },

  scenario_missing: {
    id: 'scenario_missing',
    titleRu: 'Сценарий 2: Поиск пропавших лиц',
    titleEn: 'Scenario 2: Missing Person Search',
    durationSeconds: 20,
    mapFlyTo: { center: [69.2601, 41.3100], zoom: 12, pitch: 35, bearing: -10, duration: 2000 },
    overlayType: 'search_grid',
    overlayLat: 41.310,
    overlayLon: 69.260,
    narrativeLines: [
      'Беспилотник помогает обследовать большие открытые пространства и парки.',
      'Визуальный ориентир — возможное присутствие человека — отмечено на карте.',
      'Оператор увеличивает изображение и вручную оценивает ситуацию.',
      'Координаты и ориентир передаются уполномоченным сотрудникам для проверки.',
    ],
    eventCardMock: null,
  },

  scenario_vip: {
    id: 'scenario_vip',
    titleRu: 'Сценарий 3: Мониторинг VIP-мероприятий',
    titleEn: 'Scenario 3: VIP Event Monitoring',
    durationSeconds: 20,
    mapFlyTo: { center: [69.2401, 41.2995], zoom: 13, pitch: 50, bearing: 10, duration: 2500 },
    overlayType: 'secure_perimeter',
    overlayLat: 41.299,
    overlayLon: 69.240,
    narrativeLines: [
      'Система обеспечивает воздушный обзор согласованных зон мероприятия.',
      'Дополнительный контроль подъездных путей и прилегающей территории.',
      'Видеопоток поступает в ситуационный центр в режиме реального времени.',
      'Ответственные службы оперативно обмениваются информацией и координируют действия.',
    ],
    eventCardMock: null,
  },

  scenario_detention: {
    id: 'scenario_detention',
    titleRu: 'Сценарий 4: Координация операции',
    titleEn: 'Scenario 4: Operation Coordination',
    durationSeconds: 45,
    mapFlyTo: { center: [71.7843, 40.3842], zoom: 12, pitch: 45, bearing: 25, duration: 2000 },
    overlayType: 'tactical_zone',
    overlayLat: 40.390,
    overlayLon: 71.790,
    narrativeLines: [
      'Руководитель операции получает актуальное изображение с воздуха.',
      'Видеопоток позволяет оценивать изменение обстановки в режиме реального времени.',
      'Руководитель координирует взаимодействие наземных подразделений.',
      'Непосредственное задержание проводят уполномоченные сотрудники.',
      'Видеоматериалы сохраняются для последующего анализа и документирования.',
    ],
    eventCardMock: null,
  },

  conclusion: {
    id: 'conclusion',
    titleRu: 'Итоги',
    titleEn: 'Conclusion',
    durationSeconds: 15,
    mapFlyTo: { center: [63.5, 40.5], zoom: 5.5, pitch: 10, bearing: 0, duration: 3000 },
    overlayType: null,
    overlayLat: null,
    overlayLon: null,
    narrativeLines: [
      'Беспилотники, AI и ситуационные центры формируют единую систему.',
      'Быстрое обнаружение → Проверка оператором → Передача → Координация.',
      'Новый уровень ситуационной осведомлённости для обеспечения безопасности граждан.',
    ],
    eventCardMock: null,
  },
}
