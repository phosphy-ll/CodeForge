# Подготовка к защите CodeForge
Распределение выступления ориентировочное. Личный вклад нужно подтвердить отдельно.
Примерная длительность 8:49. Кирилл 4:25, Данил 4:24. Резервные слайды вне основного времени.

## 1. CodeForge
**Kirill Kim · 19 сек.**
Кратко представьте команду и продукт. Объясните, что защита посвящена архитектуре проверки и её тестированию.
**Термины** verification, evidence
**Что показать** Show the public repository cover.

## 2. Why proof matters
**Kirill Kim · 28 сек.**
Приведите пример коммита, который существует, но ничего не доказывает о качестве решения.
**Термины** metadata, grade, task outcome
**Что показать** Point at the distinction between proof and review.

## 3. Aim and method
**Kirill Kim · 29 сек.**
Назовите метод работы. Исходный релиз служит базой сравнения, после рефакторинга выполняются тесты.
**Термины** baseline, refactoring, regression
**Что показать** Show the version tags if asked.

## 4. The learner workflow
**Kirill Kim · 30 сек.**
Коротко пройдите четыре экрана. Скриншоты сняты с реального фронтенда с тестовыми ответами.
**Термины** roadmap, milestone, daily plan
**Что показать** Point to Verification Lab as a separate destination.

## 5. System architecture
**Kirill Kim · 32 сек.**
Проследите от браузера к API. Отдельно покажите запись progress и чтение GitHub metadata.
**Термины** API, provider, persistence
**Что показать** Show app/api/v1/verification.py and app/services/submission_service.py.

## 6. Pattern inventory
**Kirill Kim · 29 сек.**
Назовите четыре полноценные реализации и объясните, почему статусы остальных маркируются отдельно.
**Термины** creational, structural, behavioral
**Что показать** Open the 23-pattern inventory if asked.

## 7. Factory Method
**Kirill Kim · 35 сек.**
Покажите абстрактный create_strategy и унаследованный verify. Фабрика создаёт продукт, а не решает, верно ли доказательство.
**Термины** creator, concrete creator, product, injection
**Что показать** Open VerificationCreator and GitHubEvidenceCreator.

## 8. Strategy
**Kirill Kim · 32 сек.**
Подчеркните, что стратегии выполняют разные политики, а результат имеет общую форму.
**Термины** strategy, context, result, delegation
**Что показать** Show VerificationStrategy and the four products.

## 9. Strategy in source code
**Kirill Kim · 31 сек.**
Проведите по трём вызовам и покажите, где происходит выбор и где результат преобразуется.
**Термины** dispatch, protocol, contract
**Что показать** Open the clickable app/verification/strategy.py link.

## 10. Structural patterns
**Danil Kim · 29 сек.**
Сравните перевод формата, упрощение интерфейса и ограничение доступа.
**Термины** adapter, facade, proxy
**Что показать** Open review_submission and DashboardService.get_dashboard.

## 11. Other mechanisms
**Danil Kim · 29 сек.**
Назовите инфраструктуру у каждого механизма. Для State объясните отсутствие отдельных объектов состояний.
**Термины** event, lifecycle, interceptor, cached accessor
**Что показать** Show app shell, review_state.py, api.ts and config.py.

## 12. SOLID and object orientation
**Danil Kim · 34 сек.**
Свяжите пять букв SOLID и четыре принципа ООП с конкретными строками. Не утверждайте, что весь проект идеально следует им.
**Термины** encapsulation, abstraction, inheritance, polymorphism
**Что показать** Show VerificationResult, AIReviewPort and the creator subclasses.

## 13. Before and after
**Danil Kim · 31 сек.**
До изменения сервис создавал все стратегии. После изменения композиция выбирает creator, который собирает один продукт.
**Термины** eager construction, Simple Factory, Abstract Factory
**Что показать** Open the before-and-after comparison.

## 14. Security and evidence
**Danil Kim · 34 сек.**
Покажите успешную и неуспешную ветки. Исход проверки не меняет баллы.
**Термины** JWT, quota, bounded response, read-only
**Что показать** Open the evidence route and VerificationResult.to_evidence_check.

## 15. Development and team
**Danil Kim · 27 сек.**
Представьте исходный план и новое дополнение. Перед защитой заполните таблицу реального вклада обоих участников.
**Термины** milestone, evidence matrix, contribution
**Что показать** Open the unchanged plan and team worksheet.

## 16. Testing and results
**Danil Kim · 34 сек.**
Объясните разбиение числа 68. Сборка и TypeScript не считаются тест-кейсами.
**Термины** ASGI, migration, test fixture, CI
**Что показать** Point to the real Actions screenshot.

## 17. Findings and next steps
**Danil Kim · 25 сек.**
Подведите итог и назовите ограничения без заявлений о производительности или сертификации.
**Термины** maintainability, reliability, shared quota
**Что показать** Return to the original aim.

## 18. References and access
**Danil Kim · 21 сек.**
Покажите QR и ссылку на релиз. После выступления открывайте дополнительные слайды по вопросам.
**Термины** references, release, traceability
**Что показать** Show the three QR codes.
