# Core Agency — static frontend template

Шаблон лендинга на основе оригинального сайта Core Agency. Работает на статическом хостинге, в том числе GitHub Pages, без Node.js, сборщика, базы данных и бэкенда.

## Структура

```text
.
├── index.html              # HTML всех восьми секций
├── css/
│   ├── styles.css         # Оригинальная дизайн-система, стили и адаптивность
│   └── template.css       # Упрощённые анимации и адаптация без фреймворков
├── js/
│   └── main.js            # Мобильное меню, эффекты и демо-интерактив
├── assets/
│   ├── images/            # Логотип, иконки и OG-изображение
│   ├── cases/             # Изображения кейсов WebP
│   ├── fonts/             # Локальные WOFF2 и fonts.css
│   └── audio/             # Музыкальная дорожка
├── .gitignore
├── .nojekyll
└── README.md
```

## Запуск локально

Можно открыть index.html напрямую в браузере (локальные JavaScript и CSS подключены относительными путями). Для наиболее близкой к хостингу проверки используйте VS Code + Live Server или запустите в корне проекта:

```sh
python -m http.server 8000
```

Откройте http://localhost:8000.

## Публикация на GitHub Pages

1. Создайте новый репозиторий (например, core-agency-template).
2. Загрузите **содержимое** этого архива в корень репозитория, включая .nojekyll.
3. В Settings → Pages установите публикацию из ветки main, папка / (root).
4. После завершения публикации откройте ссылку GitHub Pages.

Или загрузите проект с помощью Git:

```sh
git init
git add .
git commit -m "Initial static Core Agency frontend"
git branch -M main
git remote add origin https://github.com/YOUR_USERNAME/YOUR_REPO.git
git push -u origin main
```

Замените YOUR_USERNAME и YOUR_REPO на свои значения. Развёртывание не требует GitHub Actions или переменных окружения. Не выкладывайте закрытые данные и материалы без разрешения.
