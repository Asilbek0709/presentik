# Маленькая вселенная (A Little Universe)

Интерактивное путешествие по ночному небу из пяти сцен: вступление → карта звёзд с пятью вопросами → падающая звезда → созвездие → послание.

Сайт ничего не спрашивает, не сохраняет и не отправляет: форм, аналитики и cookies нет.

## Установка

Нужен Node.js 20.9 или новее.

```powershell
npm install
```

## Локальный запуск

```powershell
npm run dev
```

Откройте http://localhost:3000.

Чтобы посмотреть с телефона в той же Wi-Fi-сети, откройте адрес «Network», который команда покажет в терминале.

## Проверка и production-сборка

```powershell
npm run typecheck
```

```powershell
npm run build
```

```powershell
npm run start
```

Для сборки нужен интернет: Next.js один раз загружает шрифты Google Fonts и дальше раздаёт их вместе с сайтом.

## Публикация на Vercel

### Вариант 1 — из терминала

В папке проекта:

```powershell
npx vercel login
```

```powershell
npx vercel --prod
```

Согласитесь с настройками по умолчанию (Framework: Next.js). В конце появится ссылка.

### Вариант 2 — через GitHub

Сначала создайте в этой папке отдельный репозиторий (сейчас она лежит внутри репозитория всего рабочего стола):

```powershell
git init
```

```powershell
git add .
```

```powershell
git commit -m "A Little Universe"
```

Загрузите его на GitHub, затем на https://vercel.com/new выберите репозиторий и нажмите Deploy. Дополнительные настройки и переменные окружения не нужны.

Страница помечена `noindex`, чтобы не появляться в поиске, но открыть её может любой, у кого есть ссылка.

## Где менять содержимое

| Что | Где |
| --- | --- |
| Пять вопросов и названия категорий | `data/questions.ts` |
| Вступительный текст и кнопка | `data/scenes.ts` → `texts.intro` |
| Подсказка и счётчик на карте звёзд | `data/scenes.ts` → `texts.universe` |
| Надписи карточки | `data/scenes.ts` → `texts.card` |
| Текст про падающую звезду | `data/scenes.ts` → `texts.shooting` |
| Текст созвездия | `data/scenes.ts` → `texts.constellation` |
| Финальное послание и пожелания | `data/scenes.ts` → `texts.final.message`, `texts.final.wishes` |
| **Подпись** внизу | `data/scenes.ts` → `texts.final.signature` |
| Желание на падающей звезде | `data/scenes.ts` → `texts.shooting` |
| Музыка: аккорды и громкость | `lib/ambient.ts` |
| «Та самая» звезда: на каком узле созвездия | `components/ConstellationScene.tsx` → `CHOSEN` |
| **Секретное письмо** на последнем экране | `data/scenes.ts` → `texts.secret` |
| Картинка превью ссылки | `app/opengraph-image.png` (1200 × 630) |
| Название вкладки и превью ссылки | `data/scenes.ts` → `texts.meta` |
| Расположение звёзд и форма созвездия | `data/scenes.ts` → `starLayout`, `constellation` |
| Буква, в которую складываются пять звёзд | `data/scenes.ts` → `letterLayout`, `letterSegments` |
| Цвета | `app/globals.css` → `:root` (цвета звёзд на canvas: `hooks/useStarField.ts` → `COLORS`) |

Карта рассчитана на пять вопросов. Если добавить звёзды, добавьте им координаты в `starLayout` и замените слово «пять» в `texts.universe.complete`.

Музыка по умолчанию выключена и включается кнопкой в правом верхнем углу. На iPhone с выключенным звуком (переключатель сбоку) её может быть не слышно.

## Структура

```
app/          layout, страница, стили, иконка
components/   сцены, звёзды, карточка; Experience.tsx управляет порядком сцен
hooks/        звёздное небо на canvas и prefers-reduced-motion
data/         тексты, вопросы, координаты
lib/          общие настройки анимаций
types/        типы
```

Если в системе включено «уменьшить движение», сайт переходит в спокойный режим: небо неподвижно, перелёта и полёта падающей звезды нет.
