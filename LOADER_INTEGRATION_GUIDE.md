# Руководство по интеграции Python лоадера

Это руководство содержит всю необходимую информацию для безопасной интеграции вашего Python-лоадера с API сайта.

## 1. Обзор API

- **URL:** `https://твой-домен.xyz/api/loader/check` (замените на ваш актуальный домен)
- **Метод:** `POST`
- **Content-Type:** `application/json`

Этот эндпоинт проверяет данные пользователя, его подписку и привязку к компьютеру (HWID).

---

## 2. Безопасность и Шифрование

Безопасность является ключевым аспектом. Следуйте этим правилам, чтобы защитить данные пользователей и ваш продукт.

### Шифрование трафика (HTTPS)

**Всегда используйте `https://` в URL вашего API.** Протокол HTTPS обеспечивает TLS/SSL шифрование всего трафика между лоадером и сервером. Это защищает логины, пароли и ответы сервера от перехвата (атак типа "Man-in-the-middle").

### Хранение учетных данных

**Никогда не храните пароль пользователя в открытом виде** в исходном коде лоадера или в конфигурационных файлах.
- **Правильно:** Запрашивайте логин и пароль у пользователя при каждом запуске лоадера.
- **Допустимо (с осторожностью):** Если вы реализуете функцию "Запомнить меня", храните токен сессии или зашифрованный пароль в безопасном месте (например, в реестре Windows или защищенном файле), а не в виде простого текста.

### Привязка к железу (HWID)

HWID (Hardware ID) — это уникальный идентификатор компьютера пользователя. Он используется для предотвращения совместного использования одного аккаунта несколькими людьми.
- **Стабильность:** Убедитесь, что ваш метод генерации HWID является стабильным. Он не должен меняться после перезагрузки системы или обновления драйверов. Хорошей практикой является использование серийного номера материнской платы, UUID системы или хеша от комбинации нескольких параметров.

---

## 3. Формат Запроса

Тело запроса должно быть в формате JSON и содержать следующие поля:

```json
{
  "username": "ЛОГИН_ПОЛЬЗОВАТЕЛЯ",
  "password": "ПАРОЛЬ_ПОЛЬЗОВАТЕЛЯ",
  "hwid": "УНИКАЛЬНЫЙ_ID_ЖЕЛЕЗА"
}
```

---

## 4. Форматы Ответов

### Успешный вход (Статус 200 OK)

Сервер возвращает полную информацию о пользователе, которую вы можете использовать в лоадере (например, для отображения имени и статуса подписки).

```json
{
  "status": "success",
  "user": {
    "id": "a1b2c3d4-...",
    "username": "TestUser",
    "email": "test@example.com",
    "role": "user",
    "subscription": "30days",
    "subscriptionEnd": "2026-12-31T23:59:59.000Z",
    "hwid": "a1b2c3d4e5f6...",
    "isBlocked": false,
    "isFrozen": false,
    "avatarUrl": "/uploads/avatars/a1b2c3d4-....jpg",
    "createdAt": "2024-01-01T12:00:00.000Z"
  }
}
```

### Ответы с ошибками

- **400 Bad Request:** Не все поля (`username`, `password`, `hwid`) были переданы.
- **401 Unauthorized:** Неверный пароль.
- **402 Payment Required:** Подписка истекла.
- **403 Forbidden:** HWID не совпадает (попытка входа с другого ПК).
- **404 Not Found:** Пользователь с таким логином не найден.
- **500 Internal Server Error:** Ошибка на стороне сервера.

---

## 5. Пример реализации на Python

Этот код включает генерацию HWID, отправку запроса и обработку ответа.

```python
import requests
import platform
import uuid
import hashlib
import subprocess

def get_hwid():
    """
    Генерирует стабильный HWID на основе серийного номера материнской платы (для Windows).
    Для других ОС используется MAC-адрес.
    """
    try:
        if platform.system() == "Windows":
            # Более надежный способ для Windows
            command = "wmic baseboard get serialnumber"
            serial_number = subprocess.check_output(command, shell=True, text=True).strip().split('\n')[-1]
            return hashlib.sha256(serial_number.encode()).hexdigest()
        else:
            # Способ для Linux/macOS
            mac_address = ':'.join(['{:02x}'.format((uuid.getnode() >> i) & 0xff) for i in range(0,8*6,8)][::-1])
            return hashlib.sha256(mac_address.encode()).hexdigest()
    except Exception:
        # Запасной вариант, если основной метод не сработал
        return hashlib.sha256(str(uuid.getnode()).encode()).hexdigest()

def check_license(api_url, username, password):
    """Проверяет лицензию и возвращает данные пользователя или сообщение об ошибке."""
    payload = {
        "username": username,
        "password": password,
        "hwid": get_hwid()
    }
    
    try:
        response = requests.post(api_url, json=payload, timeout=10)
        data = response.json()
        
        if response.status_code == 200 and data.get("status") == "success":
            return True, data.get("user")
        else:
            return False, data.get("message", "Неизвестная ошибка")
            
    except requests.exceptions.RequestException as e:
        return False, f"Ошибка подключения к серверу: {e}"

# --- Пример использования ---
API_URL = "https://твой-домен.xyz/api/loader/check"

# Эти данные должны запрашиваться у пользователя через input() или GUI
user_login = "testuser" 
user_password = "password123"

is_success, response_data = check_license(API_URL, user_login, user_password)

if is_success:
    print("✅ Доступ разрешен!")
    print(f"   Пользователь: {response_data.get('username')}")
    print(f"   Подписка до: {response_data.get('subscriptionEnd')}")
    # run_main_program()
else:
    print(f"❌ Ошибка: {response_data}")

```

---

## 6. Защита кода (Anti-Tampering)

Чтобы защитить ваш Python-лоадер от реверс-инжиниринга, анализа и взлома, рекомендуется использовать **обфускаторы** или **компиляторы**.

- **PyArmor:** Мощный инструмент для обфускации Python-скриптов. Он шифрует байт-код, добавляет защиту от отладки и позволяет привязывать скрипты к конкретному железу, что делает анализ кода крайне затруднительным.

- **Cython:** Компилирует Python-код в C, а затем в машинный код (бинарные файлы `.pyd` для Windows или `.so` для Linux). Такие файлы гораздо сложнее декомпилировать по сравнению с обычными `.pyc` файлами.