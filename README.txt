WORLD ORDER 0.7 — DARK POLITICAL MAP & MILITARY STATISTICS

Files: index.html, app.js, style.css, sw.js, manifest.webmanifest
Version label: 0.7.

Changes:
- Uses the CARTO dark map without place-name labels to keep the map clean.
- Country information stays hidden until a supported country is clicked.
- Adds a separate button for global economic statistics.
- Adds a dedicated military-statistics dashboard with a country selector.
- Shows personnel by service and reserve, armored vehicles, artillery, aircraft, navy vessels, air defense, and logistics categories.
- The military dashboard uses a responsive dark command-center design with compact cards and category panels.
- Existing saved games are migrated by adding the new military-statistics data when loaded.
- Keeps orders, manual ChatGPT JSON exchange, calendar, and local saves.

Important: military figures are illustrative gameplay estimates generated from the existing country balance values. They are not verified real-world inventories or personnel counts. The interactive map and country boundaries require an internet connection.

To update the website, replace the matching project files, commit/push, and wait for deployment. To update the installed Android app, rebuild the APK with the existing GitHub Actions workflow and install the new APK over the previous version.


WORLD ORDER 0.9 — ГОРИЗОНТАЛЬНЫЙ ИНТЕРФЕЙС
- Игра рассчитана на горизонтальную ориентацию экрана (landscape).
- Для установленного PWA задана ориентация landscape; при запуске партия также запрашивает блокировку ориентации, если устройство и браузер поддерживают её.
- В портретной ориентации показывается подсказка повернуть устройство.
- Добавлена верхняя панель показателей выбранного государства игрока №1: бюджет, ВВП, промышленность и стабильность.
- На широком экране карта располагается в центральной/левой области, панели управления и статистики — справа.
- Сохранены игровые системы версии 0.7: карта, выбор стран, симуляция, приказы, военная сводка, календарь и локальные сохранения.

Обновление: замените файлы проекта содержимым архива WORLD_ORDER_0.9_LANDSCAPE.zip и опубликуйте обновление. Для установленного приложения обновите сборку APK через прежний GitHub Actions workflow.


Версия 0.9: полноэкранная стратегическая карта. Навигация по разделам открывает боковые панели поверх карты; кнопка сохранения доступна в левом меню.
