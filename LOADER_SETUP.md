# Инструкция для подключения Python лоадера к Reverse DLC

Этот API позволяет твоему лоадеру проверять лицензию пользователя, используя базу данных сайта.

## 1. Эндпоинт API
**URL:** `https://твой-адрес-сайта.replit.app/api/loader/check`  
**Метод:** `POST`  
**Формат данных:** `JSON`

## 2. Пример кода на Python (для AI)

Скопируй этот код своему ИИ-помощнику, чтобы он встроил его в лоадер:

```python
import requests
import hashlib
import platform
import uuid

def get_hwid():
    # Простой способ получить уникальный ID железа
    unique_str = platform.node() + platform.processor() + str(uuid.getnode())
    return hashlib.sha256(unique_str.encode()).hexdigest()

def check_license(username, password):
    url = "https://твой-адрес-сайта.replit.app/api/loader/check"
    payload = {
        "username": username,
        "password": password,
        "hwid": get_hwid()
    }
    
    try:
        response = requests.post(url, json=payload)
        data = response.json()
        
        if response.status_code == 200 and data.get("status") == "success":
            print(f"✅ Доступ разрешен! Подписка до: {data.get('expires')}")
            return True
        else:
            print(f"❌ Ошибка: {data.get('message')}")
            return False
    except Exception as e:
        print(f"⚠️ Ошибка сервера: {e}")
        return False

# Использование:
# if check_license("твой_логин", "твой_пароль"):
#     run_cheat()
```

## 3. Как это работает:
1. **Логин/Пароль:** Лоадер отправляет данные пользователя на сайт.
2. **HWID:** При первом запуске сайт запоминает ID твоего компьютера. Если запустить лоадер с другого ПК под тем же аккаунтом, сайт выдаст ошибку `HWID mismatch`.
3. **Проверка:** Сайт проверяет пароль (через bcrypt) и наличие активной подписки.
4. **Ответ:** Если всё ок, сайт возвращает дату окончания подписки.
