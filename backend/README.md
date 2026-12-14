
## Порты
- localhost:3000 - nestjs
- localhost:3001 - json-server

## Готовые эндпоинты
- GET /users/{user_uid} - получить данные пользователя (mock)
- GET /users/{user_uid}/records - получить записи (mock)
- GET /users/{user_uid}/category - получить категории (mock)
- POST /users - создать пользователя

### Пример запроса

http://localhost:3000/users/user-1/records

---
Запуск nest js: ``npm run start``

Запуск json-server ``npm run json``

