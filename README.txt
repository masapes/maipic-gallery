maipic gallery: развёртывание на Vercel (бесплатно)
=====================================================
В архиве: index.html (сайт), api/ (серверные функции), package.json.
Паролей и ключей в коде НЕТ: они вводятся в настройках Vercel.

ШАГ 1. GitHub
1. Зайдите на github.com, войдите или зарегистрируйтесь.
2. New repository, имя maipic-gallery, Create repository.
3. Нажмите «uploading an existing file», перетащите ВСЕ файлы из распакованного
   архива вместе с папкой api (index.html, package.json, README.txt, api),
   нажмите Commit changes.
   Проверьте: в репозитории есть папка api и в ней 4 файла.

ШАГ 2. Vercel
1. Зайдите на vercel.com, Sign Up, Continue with GitHub.
2. Add New, Project, выберите maipic-gallery, Import.
3. Framework Preset: Other. Ничего не меняйте, нажмите Deploy.

ШАГ 3. База данных (заявки и цены)
1. В проекте откройте Storage, Create Database, выберите Upstash (Redis).
2. Бесплатный план, Create, затем Connect to Project.
   Vercel сам добавит переменные KV_REST_API_URL и KV_REST_API_TOKEN.

ШАГ 4. Пароль владельца и ключ ассистента
Settings, Environment Variables, добавьте:
  ADMIN_PASSWORD = придуманный вами пароль владельца
  GEMINI_API_KEY = ключ с aistudio.google.com/apikey (бесплатно)
Или вместо Gemini: ANTHROPIC_API_KEY = ключ Claude API.
Если ассистент отвечает ошибкой, добавьте GEMINI_MODEL с названием
актуальной модели из Google AI Studio.

ШАГ 5. Перезапуск
Deployments, у последнего деплоя меню (три точки), Redeploy.
Переменные применяются только к новым деплоям.

ШАГ 6. Проверка (в том числе с телефона)
1. Откройте адрес вида maipic-gallery.vercel.app: каталог из 8 работ.
2. В карточке отправьте заявку: «Заявка отправлена».
3. Внизу страницы «Вход для владельца», пароль ADMIN_PASSWORD:
   появятся заявки, в карточке можно менять цену.
4. «Спросить ассистента»: задайте вопрос.

Пришлите адрес сайта, и я обновлю QR-код, TXT и презентацию.
